/**
 * Web copies of the approved Beastry logo. Nothing is redrawn.
 *
 * The approved files (Beastry/brand) are read, never written:
 *   public/brand/mark.jpg             round mark, on a cream square
 *   public/brand/logo-lockup.jpg      round mark and lettering, on a cream sheet
 *   public/brand/app-icon-1024.png    book and animals without the ring
 *   public/brand/og-1200x630.png      share image
 *
 * What this makes, under /media/h/<stem>-<width>-<sha256 prefix>:
 *   - the mark and the lockup, cropped to their edge with the cream sheet removed
 *   - the lockup for dark pages, with the charcoal lettering in cream and nothing else changed
 *   - the browser tab icon, from the app icon (the ring is too fine at 16px)
 *   - the share image, with the cream box behind the logo gone and the address inside the card
 *
 * It then writes src/data/brand-urls.ts, the brand block in public/_redirects,
 * and the logo in the works rail of the product pages.
 *
 * Run: node scripts/brand-logo.mjs
 */
import { createHash } from 'node:crypto';
import { globSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const INK = [58, 58, 64];
const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const raw = async (input) => {
  const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
};
const lum = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];

async function publish(buffer, stem, width, ext = 'webp') {
  const image = sharp(buffer).resize({ width, withoutEnlargement: true });
  const bytes = ext === 'png'
    ? await image.png({ compressionLevel: 9 }).toBuffer()
    : await image.webp({ quality: 90, alphaQuality: 100, effort: 6 }).toBuffer();
  const url = `/media/h/${stem}-${width}-${createHash('sha256').update(bytes).digest('hex').slice(0, 8)}.${ext}`;
  await writeFile(`public${url}`, bytes);
  console.log(url, bytes.length);
  return url;
}

/** Smallest box around the dark pixels in columns [from, to). */
function darkBox({ data, width, height }, from, to) {
  const box = { left: width, right: 0, top: height, bottom: 0 };
  for (let y = 0; y < height; y += 1) {
    for (let x = from; x < to; x += 1) {
      if (lum(data, (y * width + x) * 3) > 130) continue;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
  }
  return box;
}

/**
 * Take the cream sheet away. Everything inside the ring keeps its own pixels. Outside it the
 * drawing is only charcoal on cream, so how dark a pixel is says how much of it is ink.
 * `keep` is a box whose pixels also stay as they are (the coral heart sits on charcoal).
 */
async function cutOut(image, ringEnd, stroke, keep) {
  const { data, width, height } = image;
  const ring = darkBox(image, 0, ringEnd);
  const all = darkBox(image, 0, width);
  const cx = (ring.left + ring.right) / 2;
  const cy = (ring.top + ring.bottom) / 2;
  const rx = (ring.right - ring.left - stroke) / 2;
  const ry = (ring.bottom - ring.top - stroke) / 2;
  const sheet = lum(data, (20 * width + 20) * 3);
  const ink = lum(INK, 0);
  const out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 3;
      const o = (y * width + x) * 4;
      const inside = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
        || (keep && x >= keep.left && x <= keep.right && y >= keep.top && y <= keep.bottom);
      const cover = inside ? 1 : clamp(((sheet - lum(data, i)) / (sheet - ink) - 0.06) / 0.86);
      const own = inside || cover === 1;
      for (let c = 0; c < 3; c += 1) out[o + c] = own ? data[i + c] : INK[c];
      out[o + 3] = Math.round(cover * 255);
    }
  }
  const crop = {
    left: all.left - 3,
    top: all.top - 3,
    width: all.right - all.left + 7,
    height: all.bottom - all.top + 7,
  };
  return sharp(out, { raw: { width, height, channels: 4 } }).extract(crop).png().toBuffer();
}

/** Coral heart in the letter a, plus a small margin that is all charcoal. */
function heartBox({ data, width, height }, from) {
  const box = { left: width, right: 0, top: height, bottom: 0 };
  for (let y = 0; y < height; y += 1) {
    for (let x = from; x < width; x += 1) {
      const i = (y * width + x) * 3;
      if (data[i] < 200 || data[i] - data[i + 2] < 80) continue;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
  }
  return { left: box.left - 3, right: box.right + 3, top: box.top - 3, bottom: box.bottom + 3 };
}

const markSource = await raw('public/brand/mark.jpg');
const markCut = await cutOut(markSource, markSource.width, 17);
const markMeta = await sharp(markCut).metadata();
const side = Math.max(markMeta.width, markMeta.height);
const mark = await sharp(markCut)
  .resize({ width: side, height: side, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();

const lockupSource = await raw('public/brand/logo-lockup.jpg');
const lockup = await cutOut(lockupSource, 430, 9, heartBox(lockupSource, 440));
const lockupMeta = await sharp(lockup).metadata();

/**
 * The lockup for dark pages: the same pixels, with the charcoal lettering turned cream so it reads.
 * The round mark and the coral heart keep their colours, and the shape and size do not change.
 */
async function onDark(input) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const cream = [255, 246, 238];
  const coral = [255, 132, 115];
  const letters = Math.round(info.height * 1.06);
  for (let y = 0; y < info.height; y += 1) {
    for (let x = letters; x < info.width; x += 1) {
      const i = (y * info.width + x) * 4;
      // How far this pixel is from charcoal towards the heart's coral.
      const heart = data[i] - data[i + 2] > 12 ? clamp((data[i] - INK[0]) / (coral[0] - INK[0])) : 0;
      for (let c = 0; c < 3; c += 1) data[i + c] = Math.round(cream[c] + (coral[c] - cream[c]) * heart);
    }
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}
const lockupDark = await onDark(lockup);

/** The share image: same card, same lettering, same words; only the box and the spacing change. */
async function shareImage() {
  const image = await raw('public/brand/og-1200x630.png');
  const { data, width, height } = image;
  const at = (x, y) => (y * width + x) * 3;
  // The bare card. The address crosses the card's lower edge, so those rows are carried straight
  // across; the rest is filled smoothly from the pixels around it, so no patch edge shows.
  const bare = Float32Array.from(data);
  for (let y = 519; y <= 548; y += 1) {
    for (let c = 0; c < 3; c += 1) {
      const a = data[at(538, y) + c];
      const b = data[at(660, y) + c];
      for (let x = 539; x < 660; x += 1) bare[at(x, y) + c] = a + ((b - a) * (x - 538)) / 122;
    }
  }
  const fill = (left, right, top, bottom) => {
    for (let y = top; y <= bottom; y += 1) {
      for (let c = 0; c < 3; c += 1) {
        const a = bare[at(left - 1, y) + c];
        const b = bare[at(right + 1, y) + c];
        for (let x = left; x <= right; x += 1) bare[at(x, y) + c] = a + ((b - a) * (x - left + 1)) / (right - left + 2);
      }
    }
    for (let pass = 0; pass < 900; pass += 1) {
      for (let y = top; y <= bottom; y += 1) {
        for (let x = left; x <= right; x += 1) {
          const i = at(x, y);
          for (let c = i; c < i + 3; c += 1) {
            const around = (bare[c - 3] + bare[c + 3] + bare[c - width * 3] + bare[c + width * 3]) / 4;
            bare[c] += 1.96 * (around - bare[c]);
          }
        }
      }
    }
  };
  fill(186, 1014, 154, 386);
  fill(468, 732, 430, 518);
  const out = Buffer.from(Uint8ClampedArray.from(bare));
  // The words keep their own pixels and move up as one block.
  const rise = 54;
  const address = [128, 118, 110];
  for (let y = 430; y <= 552; y += 1) {
    for (let x = 440; x <= 760; x += 1) {
      const from = at(x, y);
      const to = at(x, y - rise);
      if ([0, 1, 2].every((c) => Math.abs(data[from + c] - bare[from + c]) < 5)) continue;
      const shade = (lum(bare, from) - lum(data, from)) / (lum(bare, from) - lum(address, 0));
      for (let c = 0; c < 3; c += 1) {
        out[to + c] = y > 519
          ? clamp(bare[to + c] + (address[c] - bare[to + c]) * clamp(shade), 0, 255)
          : clamp(bare[to + c] + data[from + c] - bare[from + c], 0, 255);
      }
    }
  }
  const logoWidth = 760;
  const logo = await sharp(lockup).resize({ width: logoWidth }).png().toBuffer();
  return sharp(out, { raw: { width, height, channels: 3 } })
    .composite([{ input: logo, left: (width - logoWidth) / 2, top: 142 }])
    .png()
    .toBuffer();
}

/** The tab icon: the app icon cropped closer, so the book is as large as a tab allows. */
const tabSide = 880;
const tabIcon = await sharp('public/brand/app-icon-1024.png')
  .extract({ left: 72, top: 71, width: tabSide, height: tabSide })
  .composite([{
    input: Buffer.from(`<svg width="${tabSide}" height="${tabSide}"><rect width="${tabSide}" height="${tabSide}" rx="190"/></svg>`),
    blend: 'dest-in',
  }])
  .png()
  .toBuffer();

const urls = {
  mark40: await publish(mark, 'beastry-round', 40),
  mark80: await publish(mark, 'beastry-round', 80),
  lockup420: await publish(lockup, 'beastry-lockup', 420),
  lockup840: await publish(lockup, 'beastry-lockup', 840),
  lockupDark420: await publish(lockupDark, 'beastry-lockup-dark', 420),
  lockupDark840: await publish(lockupDark, 'beastry-lockup-dark', 840),
  icon32: await publish(tabIcon, 'beastry-tab', 32, 'png'),
  icon96: await publish(tabIcon, 'beastry-tab', 96, 'png'),
  share: await publish(await shareImage(), 'beastry-share', 1200, 'png'),
};
const lockupHeight = Math.round((840 * lockupMeta.height) / lockupMeta.width);

await writeFile('src/data/brand-urls.ts', `/** Logo files pages request, made by scripts/brand-logo.mjs from the approved art in public/brand/. */
export const brand = {
  mark40: '${urls.mark40}',
  mark80: '${urls.mark80}',
  lockup420: '${urls.lockup420}',
  lockup840: '${urls.lockup840}',
  lockupDark420: '${urls.lockupDark420}',
  lockupDark840: '${urls.lockupDark840}',
  lockupWidth: 840,
  lockupHeight: ${lockupHeight},
  icon32: '${urls.icon32}',
  icon96: '${urls.icon96}',
  share: '${urls.share}',
} as const;
`);

const block = [
  '# Logo files. scripts/brand-logo.mjs rewrites this block.',
  '# BEGIN BRAND REDIRECTS',
  `/favicon.svg ${urls.icon96} 301`,
  `/brand/mark-64.webp ${urls.mark80} 301`,
  `/brand/og-1200x630.png ${urls.share} 301`,
  '# END BRAND REDIRECTS',
].join('\n');
const marker = /# Logo files\. scripts[\s\S]*?# END BRAND REDIRECTS/;
const redirects = await readFile('public/_redirects', 'utf8');
await writeFile('public/_redirects', marker.test(redirects)
  ? redirects.replace(marker, block)
  : `${redirects.trimEnd()}\n\n${block}\n`);

const railLogo = /(<a class="beastry-home"[^>]*>\s*)<img [^>]*>/;
for (const file of globSync('public/**/*.html')) {
  const html = await readFile(file, 'utf8');
  if (!railLogo.test(html)) continue;
  const next = html.replace(railLogo, `$1<img src="${urls.mark40}" srcset="${urls.mark40} 1x, ${urls.mark80} 2x" alt="" width="40" height="40">`);
  if (next !== html) await writeFile(file, next);
}

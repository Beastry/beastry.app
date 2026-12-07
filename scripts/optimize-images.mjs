/**
 * Make the web-sized copies of large source images.
 *
 * The originals in public/ stay as the sourced files (see docs/asset-sources.md).
 * Pages use the copies listed here. Run after replacing an original:
 *
 *   node scripts/optimize-images.mjs
 *
 * Squirrel and swallow files that pages display are content-addressed.
 * If the new bytes differ from the file at the published URL, this writes
 * /media/h/<name>-<sha256 prefix> and points the pages and the 301s at it.
 * It does not overwrite a URL the site already publishes with different bytes.
 */
import sharp from 'sharp';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { nextPublishedUrl, readPublishedUrls } from './mascot-urls.mjs';

const jobs = [
  // Header mark is shown at ~27px; hero mark at up to 220px.
  { from: 'public/brand/mark.jpg', to: 'public/brand/mark-64.webp', width: 64 },
  { from: 'public/brand/mark.jpg', to: 'public/brand/mark-440.webp', width: 440 },
  { from: 'public/brand/app-icon-1024.png', to: 'public/brand/apple-touch-icon.png', width: 180, png: true },
  // 一酱 derivatives are already fresh on the custom domain and stay at these names.
  { from: 'public/media/octoshot-yijiang.png', to: 'public/media/octoshot-yijiang-220.webp', width: 220 },
  { from: 'public/media/octoshot-yijiang.png', to: 'public/media/octoshot-yijiang-440.webp', width: 440 },
  // Product icons are shown at 42–72px. These names were never the stale mascot URLs.
  { from: 'public/mijiabar/assets/icon.png', to: 'public/media/mijiabar-icon-144.webp', width: 144 },
  { from: 'public/media/letterbee-icon.png', to: 'public/media/letterbee-icon-144.webp', width: 144, lossless: true },
  { from: 'public/media/agentkey-icon.png', to: 'public/media/agentkey-icon-144.webp', width: 144, lossless: true },
  { from: 'public/media/splatty-icon.png', to: 'public/media/splatty-icon-144.webp', width: 144, lossless: true },
  { from: 'public/media/clipboard-icon.png', to: 'public/media/clipboard-icon-144.webp', width: 144, lossless: true },
  { from: 'public/media/pdf-reader-icon.png', to: 'public/media/pdf-reader-icon-144.webp', width: 144, lossless: true },
  { from: 'public/media/jiyi-icon.png', to: 'public/media/jiyi-icon-144.webp', width: 144, lossless: true },
  // Stow screenshot is shown at up to 640px wide. A re-encode, not a different picture.
  { from: 'public/stow/assets/grid-light.webp', to: 'public/media/stow-grid-light-640.webp', width: 640 },
  { from: 'public/stow/assets/grid-light.webp', to: 'public/media/stow-grid-light-1280.webp', width: 1280 },
];

for (const job of jobs) {
  const image = sharp(job.from).resize({ width: job.width, withoutEnlargement: true });
  const encoded = job.png
    ? image.png({ compressionLevel: 9 })
    : image.webp(job.lossless ? { lossless: true } : { quality: 82, effort: 6 });
  await encoded.toFile(job.to);
  console.log(`${job.to}`);
}

/** Mascot outputs. `id` matches readPublishedUrls(). `legacies` are the old stable names. */
const mascots = [
  {
    id: 'stowPng',
    from: 'public/media/stow-squirrel.png',
    copy: true,
    stem: 'stow-squirrel',
    ext: 'png',
    hashLen: 8,
    group: 'stow',
    field: 'png',
    legacies: ['/media/stow-squirrel.svg', '/media/stow-squirrel.png'],
  },
  {
    id: 'stow220',
    from: 'public/media/stow-squirrel.png',
    width: 220,
    lossless: true,
    stem: 'stow-squirrel-220',
    ext: 'webp',
    hashLen: 8,
    group: 'stow',
    field: 'webp220',
    legacies: ['/media/stow-squirrel-220.webp'],
  },
  {
    id: 'stow440',
    from: 'public/media/stow-squirrel.png',
    width: 440,
    lossless: true,
    stem: 'stow-squirrel-440',
    ext: 'webp',
    hashLen: 8,
    group: 'stow',
    field: 'webp440',
    // Origin already had the approved 440 art, but /media/stow-squirrel-440.webp
    // stayed cached as the older sitting squirrel on some Cloudflare POPs.
    // Keep the stable file and 301 it, the same way as the 220 WebP.
    legacies: ['/media/stow-squirrel-440.webp'],
  },
  {
    id: 'swallowPng',
    from: 'public/media/mijiabar-swallow.png',
    copy: true,
    stem: 'mijiabar-swallow',
    ext: 'png',
    hashLen: 8,
    group: 'swallow',
    field: 'png',
    legacies: ['/media/mijiabar-swallow.svg', '/media/mijiabar-swallow.png'],
  },
  {
    id: 'swallow190',
    from: 'public/media/mijiabar-swallow.png',
    width: 190,
    lossless: true,
    stem: 'mijiabar-swallow-190',
    ext: 'webp',
    hashLen: 12,
    group: 'swallow',
    field: 'webp190',
    legacies: ['/media/mijiabar-swallow-190.webp'],
  },
  {
    id: 'swallow380',
    from: 'public/media/mijiabar-swallow.png',
    width: 380,
    lossless: true,
    stem: 'mijiabar-swallow-380',
    ext: 'webp',
    hashLen: 8,
    group: 'swallow',
    field: 'webp380',
    legacies: [],
  },
];

const published = readPublishedUrls(await readFile('src/data/mascot-urls.ts', 'utf8'));
const next = {};
const redirects = [];

for (const item of mascots) {
  const previousUrl = published[item.id];
  let previousBytes = null;
  try {
    previousBytes = await readFile(`public${previousUrl}`);
  } catch {
    previousBytes = null;
  }
  const encoded = item.copy
    ? await readFile(item.from)
    : await sharp(item.from)
        .resize({ width: item.width, withoutEnlargement: true })
        .webp(item.lossless ? { lossless: true } : { quality: 82, effort: 6 })
        .toBuffer();
  const url = nextPublishedUrl({
    previousUrl,
    previousBytes,
    nextBytes: encoded,
    stem: item.stem,
    ext: item.ext,
    hashLen: item.hashLen,
  });
  next[item.id] = url;
  const dest = `public${url}`;
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, encoded);
  // The stable name stays on disk too, so a redirect that fails closed still is not a 404.
  if (url !== `/${item.from.replace(/^public\//, '')}` && item.legacies.some((legacy) => legacy.endsWith(`.${item.ext}`))) {
    const stable = item.legacies.find((legacy) => legacy.endsWith(`.${item.ext}`));
    await writeFile(`public${stable}`, encoded);
  }
  const sources = new Set(item.legacies);
  if (previousUrl !== url) sources.add(previousUrl);
  for (const from of sources) {
    if (from !== url) redirects.push(`${from} ${url} 301`);
  }
  console.log(`${url}`);
}

const module = `/** Public URLs for the squirrel and swallow files pages request.
 *  The hash is a sha256 prefix of the file. scripts/optimize-images.mjs
 *  publishes a new name when those bytes change. It does not reuse the old URL.
 *  Legacy names in public/_redirects 301 here. The 380px swallow WebP stays
 *  at its current name until those bytes change.
 */
export const stowSquirrel = {
  png: '${next.stowPng}',
  webp220: '${next.stow220}',
  webp440: '${next.stow440}',
} as const;

export const mijiabarSwallow = {
  png: '${next.swallowPng}',
  webp190: '${next.swallow190}',
  webp380: '${next.swallow380}',
} as const;
`;
await writeFile('src/data/mascot-urls.ts', module);

const block = [
  '# Content-addressed squirrel and swallow files. scripts/optimize-images.mjs rewrites this block.',
  '# A bookmarked or cached name 301s to the file pages use. It must not 404.',
  '# BEGIN MASCOT REDIRECTS',
  ...redirects,
  '# END MASCOT REDIRECTS',
].join('\n');

let redirectFile = await readFile('public/_redirects', 'utf8');
const marker = /# Content-addressed squirrel[\s\S]*?# END MASCOT REDIRECTS/;
if (!marker.test(redirectFile)) throw new Error('mascot redirect block missing from public/_redirects');
redirectFile = redirectFile.replace(marker, block);
await writeFile('public/_redirects', redirectFile);

const pages = ['public/stow/index.html', 'public/mijiabar/index.html', 'public/mijiabar/zh-CN.html', 'public/mijiabar/zh-TW.html'];
for (const item of mascots) {
  const url = next[item.id];
  const hashed = new RegExp(String.raw`/media/h/${item.stem}-[0-9a-f]{${item.hashLen}}\.${item.ext}`, 'g');
  for (const file of pages) {
    const text = await readFile(file, 'utf8');
    let updated = text.replace(hashed, url);
    for (const legacy of item.legacies) {
      updated = updated.replaceAll(`src="${legacy}"`, `src="${url}"`);
      updated = updated.replaceAll(`srcset="${legacy}`, `srcset="${url}`);
      updated = updated.replaceAll(`${legacy} 1x`, `${url} 1x`);
    }
    if (updated !== text) await writeFile(file, updated);
  }
}

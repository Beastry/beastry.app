/**
 * Right-sized WebP copies of rasters the pages actually display.
 *
 * New bytes go to /media/h/<stem>-<width>-<sha256 prefix>.webp so a cached
 * URL cannot keep an older or larger file. Sources are only resized.
 * Locked files are read, never written:
 *   public/stow/favicon.svg
 *   public/mijiabar/assets/icon.png
 *   public/octoshot/brand/logo.svg
 *
 * Run: node scripts/size-page-images.mjs
 */
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

const hashOf = (buf) => createHash('sha256').update(buf).digest('hex');

async function publish(from, width, { stem, lossless, png = false }) {
  const image = sharp(from).resize({ width, withoutEnlargement: true });
  const buf = png
    ? await image.png({ compressionLevel: 9 }).toBuffer()
    : await image.webp(lossless ? { lossless: true } : { quality: 82, effort: 6 }).toBuffer();
  const meta = await sharp(buf).metadata();
  const ext = png ? 'png' : 'webp';
  const url = `/media/h/${stem}-${width}-${hashOf(buf).slice(0, 8)}.${ext}`;
  const dest = `public${url}`;
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, buf);
  return { url, bytes: buf.length, width: meta.width, height: meta.height };
}

const icons = [
  ['agentkey-icon', 'public/media/agentkey-icon.png'],
  ['splatty-icon', 'public/media/splatty-icon.png'],
  ['letterbee-icon', 'public/media/letterbee-icon.png'],
  ['clipboard-icon', 'public/media/clipboard-icon.png'],
  ['pdf-reader-icon', 'public/media/pdf-reader-icon.png'],
  ['jiyi-icon', 'public/media/jiyi-icon.png'],
];
const mascots = [
  ['agentkey-owl', 'public/media/agentkey-owl.png'],
  ['splatty-chameleon', 'public/media/splatty-chameleon.png'],
  ['letterbee', 'public/media/letterbee.png'],
  ['clipboard-kangaroo', 'public/media/clipboard-kangaroo.png'],
  ['pdf-reader-bookworm', 'public/media/pdf-reader-bookworm.png'],
  ['jiyi-elephant', 'public/media/jiyi-elephant.png'],
  ['stow-squirrel', 'public/media/h/stow-squirrel-5020f357.png'],
  ['mijiabar-swallow', 'public/media/h/mijiabar-swallow-e2a2c5ca.png'],
];

const made = {};
async function sizes(id, from, widths, opts) {
  made[id] = {};
  for (const width of widths) {
    made[id][width] = await publish(from, width, { stem: id, ...opts });
    console.log(made[id][width].url, made[id][width].bytes);
  }
}

for (const [id, from] of icons) {
  await sizes(id, from, [28, 56, 112, 224], { lossless: true });
  made[id][32] = await publish(from, 32, { stem: id, png: true });
  console.log(made[id][32].url, made[id][32].bytes);
}
for (const [id, from] of mascots) {
  await sizes(id, from, [72, 144, 148, 296], { lossless: true });
  // The intro pages show the drawing at up to 280px, so this is its 2x copy.
  made[id][560] = await publish(from, 560, { stem: id, lossless: false });
  console.log(made[id][560].url, made[id][560].bytes);
}
await sizes('mijiabar-icon', 'public/mijiabar/assets/icon.png', [28, 56, 96, 192, 112, 224], { lossless: true });
await sizes('octoshot-icon', 'public/octoshot/brand/icon-512.png', [28, 56, 72, 88, 112, 144, 168, 176, 336], { lossless: true });
await sizes('beastry-mark', 'public/stow/assets/beastry-mark.jpg', [28, 56], { lossless: false });

const stowKeep = [
  // display 1x width, original stays the 2x file
  ['grid', 1120],
  ['steps', 1120],
  ['editing', 1120],
  ['tour-install-1', 1000],
  ['tour-install-2', 1000],
  ['tour-install-3', 1000],
  ['tour-install-4', 1000],
  ['tour-install-5', 1000],
  ['tour-pack-1', 1000],
  ['tour-pack-2', 1000],
  ['tour-pack-3', 1000],
  ['tour-pack-4', 1000],
  ['tour-pack-5', 1000],
  ['tray', 330],
];
const stowFiles = {
  grid: ['assets/grid-light.webp', 'assets/grid-dark.webp'],
  steps: ['assets/steps-light.webp', 'assets/steps-dark.webp'],
  editing: ['assets/editing-light.webp', 'assets/editing-dark.webp'],
  tray: ['assets/tray-light.webp', 'assets/tray-dark.webp'],
};
for (let n = 1; n <= 5; n += 1) {
  stowFiles[`tour-install-${n}`] = [`assets/tour/install-${n}-light.webp`, `assets/tour/install-${n}-dark.webp`];
  stowFiles[`tour-pack-${n}`] = [`assets/tour/pack-${n}-light.webp`, `assets/tour/pack-${n}-dark.webp`];
}
const stowOneX = {};
for (const [id, width] of stowKeep) {
  stowOneX[id] = [];
  for (const rel of stowFiles[id]) {
    const file = await publish(`public/stow/${rel}`, width, { stem: `stow-${id}-${rel.includes('dark') ? 'dark' : 'light'}`, lossless: false });
    stowOneX[id].push(file);
    console.log(file.url, file.bytes);
  }
}

const stowReplace = [
  ['glance', 400, 800, 'assets/glance-light.webp', 'assets/glance-dark.webp'],
  ['recents', 560, 1120, 'assets/recents-light.webp', 'assets/recents-dark.webp'],
  ['quicklook', 560, 1120, 'assets/quicklook-light.webp', 'assets/quicklook-dark.webp'],
];
const stowBoth = {};
for (const [id, one, two, light, dark] of stowReplace) {
  stowBoth[id] = {
    light: [
      await publish(`public/stow/${light}`, one, { stem: `stow-${id}-light`, lossless: false }),
      await publish(`public/stow/${light}`, two, { stem: `stow-${id}-light`, lossless: false }),
    ],
    dark: [
      await publish(`public/stow/${dark}`, one, { stem: `stow-${id}-dark`, lossless: false }),
      await publish(`public/stow/${dark}`, two, { stem: `stow-${id}-dark`, lossless: false }),
    ],
  };
  for (const file of [...stowBoth[id].light, ...stowBoth[id].dark]) console.log(file.url, file.bytes);
}

const demos = ['lighthouse', 'pier', 'night', 'rope', 'doc'];
const demo = {};
for (const name of demos) {
  demo[name] = {};
  for (const width of [20, 40, 210, 420]) {
    demo[name][width] = await publish(`public/stow/assets/demo/${name}.webp`, width, {
      stem: `stow-demo-${name}`,
      lossless: false,
    });
    console.log(demo[name][width].url, demo[name][width].bytes);
  }
}

const shots = [
  ['hero', 920, 1840],
  ['capture-modebar', 420, 840],
  ['quick-access-stack', 420, 840],
  ['annotate', 420, 840],
  ['settings-shortcuts', 420, 840],
  ['ocr', 420, 840],
];
const shot = {};
for (const lang of ['en', 'zh']) {
  shot[lang] = {};
  for (const [name, one, two] of shots) {
    const from = `public/octoshot/screenshots/${lang}/${name}.webp`;
    shot[lang][name] = [
      await publish(from, one, { stem: `octoshot-${lang}-${name}`, lossless: false }),
      await publish(from, two, { stem: `octoshot-${lang}-${name}`, lossless: false }),
    ];
    for (const file of shot[lang][name]) console.log(file.url, file.bytes);
  }
}

// Homepage and works-list stage is at most 640px wide. 1x/2x from the full screenshot.
const homeHero = {};
for (const lang of ['en', 'zh']) {
  const from = `public/octoshot/screenshots/${lang}/hero.webp`;
  homeHero[lang] = [
    await publish(from, 640, { stem: `octoshot-${lang}-hero-home`, lossless: false }),
    await publish(from, 1280, { stem: `octoshot-${lang}-hero-home`, lossless: false }),
  ];
  for (const file of homeHero[lang]) console.log(file.url, file.bytes);
}

const redirects = [];
function redirect(from, to) {
  if (from !== to) redirects.push(`${from} ${to} 301`);
}
for (const [id] of icons) {
  redirect(`/media/${id}.png`, made[id][224].url);
}
for (const [id] of mascots) {
  if (id === 'stow-squirrel' || id === 'mijiabar-swallow') continue;
  const from = id === 'letterbee' ? '/media/letterbee.png' : `/media/${id}.png`;
  redirect(from, made[id][296].url);
}
redirect('/stow/assets/beastry-mark.jpg', made['beastry-mark'][56].url);
redirect('/octoshot/brand/icon-512.png', made['octoshot-icon'][336].url);
for (const [id, , , light, dark] of stowReplace) {
  redirect(`/stow/${light}`, stowBoth[id].light[1].url);
  redirect(`/stow/${dark}`, stowBoth[id].dark[1].url);
}
for (const name of demos) {
  redirect(`/stow/assets/demo/${name}.webp`, demo[name][420].url);
}
for (const lang of ['en', 'zh']) {
  for (const [name] of shots) {
    redirect(`/octoshot/screenshots/${lang}/${name}-web.webp`, shot[lang][name][0].url);
    redirect(`/octoshot/screenshots/${lang}/${name}.webp`, shot[lang][name][1].url);
  }
}

const record = { made, stowOneX, stowBoth, demo, shot, homeHero, redirects };
await writeFile('src/data/sized-images.json', JSON.stringify(record, null, 2) + '\n');

function xpair(one, two) {
  return `${one} 1x, ${two} 2x`;
}

function retargetImgs(html, src, width, one, two) {
  const re = new RegExp(`<img\\b[^>]*\\bsrc="${src.replaceAll('/', '\\/')}"[^>]*>`, 'g');
  let hits = 0;
  const next = html.replace(re, (tag) => {
    const found = tag.match(/\bwidth="(\d+)"/);
    if (!found || found[1] !== String(width)) return tag;
    hits += 1;
    let out = tag.replace(`src="${src}"`, `src="${one}"`);
    const set = `srcset="${xpair(one, two)}"`;
    if (/\bsrcset="/.test(out)) out = out.replace(/\bsrcset="[^"]*"/, set);
    else out = out.replace(`src="${one}"`, `src="${one}" ${set}`);
    return out;
  });
  return { html: next, hits };
}

const htmlFiles = [
  'public/stow/index.html',
  'public/mijiabar/index.html',
  'public/mijiabar/zh-CN.html',
  'public/mijiabar/zh-TW.html',
  'public/octoshot/en/index.html',
  'public/octoshot/zh/index.html',
  'public/agentkey/index.html',
  'public/splatty/index.html',
  'public/clipboard/index.html',
  'public/pdf-reader/index.html',
  'public/jiyi-mianbao/index.html',
  'public/zh/letterbee/index.html',
  'public/en/letterbee/index.html',
  'public/letterbee/index.html',
];
async function walkHtml(dir, out = []) {
  for (const ent of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, ent.name);
    if (ent.isDirectory()) await walkHtml(path, out);
    else if (ent.name.endsWith('.html')) out.push(path);
  }
  return out;
}
for (const path of await walkHtml('public/octoshot')) {
  if (path.includes(`${join('docs')}`) && !htmlFiles.includes(path)) htmlFiles.push(path);
}

for (const file of htmlFiles) {
  let html = await readFile(file, 'utf8');
  const before = html;
  for (const [id] of icons) {
    const src = `/media/${id}.png`;
    for (const [width, oneW, twoW] of [[28, 28, 56], [112, 112, 224]]) {
      const result = retargetImgs(html, src, width, made[id][oneW].url, made[id][twoW].url);
      html = result.html;
    }
    html = html.replaceAll(`<link rel="icon" href="${src}">`, `<link rel="icon" href="${made[id][32].url}">`);
  }
  for (const [id] of mascots) {
    const src = id === 'stow-squirrel'
      ? '/media/h/stow-squirrel-5020f357.png'
      : id === 'mijiabar-swallow'
        ? '/media/h/mijiabar-swallow-e2a2c5ca.png'
        : id === 'letterbee'
          ? '/media/letterbee.png'
          : `/media/${id}.png`;
    for (const [width, oneW, twoW] of [[148, 148, 296], [88, 72, 144]]) {
      const result = retargetImgs(html, src, width, made[id][oneW].url, made[id][twoW].url);
      html = result.html;
    }
  }
  for (const [width, oneW, twoW] of [[28, 28, 56], [112, 112, 224], [96, 96, 192]]) {
    const result = retargetImgs(html, '/mijiabar/assets/icon.png', width, made['mijiabar-icon'][oneW].url, made['mijiabar-icon'][twoW].url);
    html = result.html;
  }
  for (const [width, oneW, twoW] of [[28, 28, 56], [56, 56, 112], [72, 72, 144], [88, 88, 176], [168, 168, 336]]) {
    const result = retargetImgs(html, '/octoshot/brand/icon-512.png', width, made['octoshot-icon'][oneW].url, made['octoshot-icon'][twoW].url);
    html = result.html;
  }
  if (file === 'public/stow/index.html') {
    const swapAttr = (attr, rel, one, two) => {
      const from = `${attr}="${rel}"`;
      const to = attr.startsWith('data-srcset') || attr === 'srcset'
        ? `${attr}="${xpair(one, two)}"`
        : `${attr}="${one}" ${attr === 'src' ? 'srcset' : 'data-srcset'}="${xpair(one, two)}"`;
      if (!html.includes(from)) throw new Error(`missing ${from}`);
      html = html.replaceAll(from, to);
    };
    const keepIds = ['grid', 'steps', 'editing', 'tray'];
    for (let n = 1; n <= 5; n += 1) {
      keepIds.push(`tour-install-${n}`, `tour-pack-${n}`);
    }
    for (const id of keepIds) {
      const [lightRel, darkRel] = stowFiles[id];
      const [lightOne, darkOne] = stowOneX[id];
      const lightTwo = lightRel;
      const darkTwo = darkRel;
      if (html.includes(`data-src="${lightRel}"`)) {
        swapAttr('data-srcset', darkRel, darkOne.url, darkTwo);
        swapAttr('data-src', lightRel, lightOne.url, lightTwo);
      } else {
        swapAttr('srcset', darkRel, darkOne.url, darkTwo);
        swapAttr('src', lightRel, lightOne.url, lightTwo);
      }
    }
    for (const [id, , , lightRel, darkRel] of stowReplace) {
      const pair = stowBoth[id];
      swapAttr('srcset', darkRel, pair.dark[0].url, pair.dark[1].url);
      swapAttr('src', lightRel, pair.light[0].url, pair.light[1].url);
    }
    html = html.replace(
      'src="assets/beastry-mark.jpg"',
      `src="${made['beastry-mark'][28].url}" srcset="${xpair(made['beastry-mark'][28].url, made['beastry-mark'][56].url)}"`,
    );
    const pal = {
      dawn: 'lighthouse',
      sea: 'pier',
      night: 'night',
      rope: 'rope',
      doc: 'doc',
    };
    for (const [klass, name] of Object.entries(pal)) {
      const big = demo[name][420].url;
      const mid = demo[name][210].url;
      const tiny = demo[name][40].url;
      const from = new RegExp(
        `\\.pal-${klass}\\s+\\{ background-image: url\\("assets/demo/${name}\\.webp"\\); background-size: cover; background-position: center; \\}`,
      );
      const to = [
        `.pal-${klass} { background-image: url("${big}"); background-image: image-set(url("${mid}") 1x, url("${big}") 2x); background-size: cover; background-position: center; }`,
        `.mini.pal-${klass} { background-image: url("${tiny}"); }`,
      ].join('\n');
      if (!from.test(html)) throw new Error(`missing palette ${klass}`);
      html = html.replace(from, to);
    }
  }
  for (const lang of ['en', 'zh']) {
    if (file !== `public/octoshot/${lang}/index.html`) continue;
    for (const [name] of shots) {
      const [one, two] = shot[lang][name];
      const oldSet = `srcset="/octoshot/screenshots/${lang}/${name}-web.webp 1x, /octoshot/screenshots/${lang}/${name}.webp 2x"`;
      const newSet = `srcset="${xpair(one.url, two.url)}"`;
      if (!html.includes(oldSet)) throw new Error(`missing ${oldSet}`);
      html = html.replaceAll(oldSet, newSet);
      html = html.replaceAll(`src="/octoshot/screenshots/${lang}/${name}-web.webp"`, `src="${one.url}"`);
    }
  }
  if (html === before) continue;
  const leftover = html.match(/src="\/media\/(?:agentkey-icon|splatty-icon|letterbee-icon|clipboard-icon|pdf-reader-icon|jiyi-icon|agentkey-owl|splatty-chameleon|clipboard-kangaroo|pdf-reader-bookworm|jiyi-elephant)\.png"|src="\/media\/letterbee\.png"|src="\/media\/h\/stow-squirrel-5020f357\.png"|src="\/media\/h\/mijiabar-swallow-e2a2c5ca\.png"|src="\/octoshot\/brand\/icon-512\.png"/);
  if (leftover) throw new Error(`${file} still has ${leftover[0]}`);
  await writeFile(file, html);
  console.log('updated', file);
}

let redirectFile = await readFile('public/_redirects', 'utf8');
const block = [
  '# Display-sized copies. scripts/size-page-images.mjs rewrites this block.',
  '# The previous URL 301s at the origin. The file stays on disk, so a missed redirect is not a 404.',
  '# BEGIN SIZED REDIRECTS',
  ...redirects,
  '# END SIZED REDIRECTS',
  '',
].join('\n');
const marker = /# Display-sized copies[\s\S]*?# END SIZED REDIRECTS\n?/;
if (marker.test(redirectFile)) redirectFile = redirectFile.replace(marker, block);
else redirectFile = `${redirectFile.trimEnd()}\n\n${block}`;
await writeFile('public/_redirects', redirectFile);
console.log('redirects', redirects.length);

let site = await readFile('src/data/site.ts', 'utf8');
const zhHero = homeHero.zh;
const enHero = homeHero.en;
const shotFrom = `src: '/octoshot/screenshots/zh/hero-web.webp',
      srcEn: '/octoshot/screenshots/en/hero-web.webp',`;
const shotTo = `src: '${zhHero[0].url}',
      srcEn: '${enHero[0].url}',
      srcset: '${xpair(zhHero[0].url, zhHero[1].url)}',
      srcsetEn: '${xpair(enHero[0].url, enHero[1].url)}',`;
if (!site.includes(shotFrom)) throw new Error('site.ts octoshot shot src missing');
site = site.replace(shotFrom, shotTo);
await writeFile('src/data/site.ts', site);
console.log('updated src/data/site.ts');

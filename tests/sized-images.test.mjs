import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import sharp from 'sharp';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url));
const text = (path) => read(path).toString('utf8');

test('locked app icons keep their bytes and the squirrel 2x stays the leaning pose', () => {
  const locks = {
    'public/stow/favicon.svg': 'a8ce4bd4',
    'public/mijiabar/assets/icon.png': '1a414ddf',
    'public/octoshot/brand/logo.svg': '41927031',
  };
  for (const [path, prefix] of Object.entries(locks)) {
    const hash = createHash('sha256').update(read(path)).digest('hex');
    assert.equal(hash.startsWith(prefix), true, `${path} ${hash}`);
  }
  const squirrel = createHash('sha256')
    .update(read('public/media/h/stow-squirrel-440-125af271.webp'))
    .digest('hex');
  assert.equal(squirrel, '125af27165575f60b32c364a2f68e439ad94f09fe5e3b7ae6f186af8e46b3d30');
  assert.equal(
    createHash('sha256').update(read('public/media/h/stow-squirrel-5020f357.png')).digest('hex').startsWith('5020f357'),
    true,
  );
});

test('display-sized files exist at the published size and pages do not request the stale squirrel URL', () => {
  const record = JSON.parse(text('src/data/sized-images.json'));
  const redirects = text('public/_redirects');
  assert.match(redirects, /# BEGIN SIZED REDIRECTS/);
  assert.match(redirects, /# END SIZED REDIRECTS/);
  for (const line of record.redirects) {
    assert.match(redirects, new RegExp(`^${line.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'm'), line);
    const target = line.split(' ')[1];
    assert.equal(read(`public${target}`).length > 0, true, target);
  }
  assert.doesNotMatch(redirects, /^\/mijiabar\/assets\/icon\.png /m);
  assert.doesNotMatch(redirects, /^\/stow\/favicon\.svg /m);
  assert.doesNotMatch(redirects, /^\/octoshot\/brand\/logo\.svg /m);
  assert.doesNotMatch(redirects, /^\/media\/h\/stow-squirrel-5020f357\.png /m);
  assert.doesNotMatch(redirects, /^\/media\/h\/stow-squirrel-440-125af271\.webp /m);
  assert.doesNotMatch(redirects, /^\/media\/h\/mijiabar-swallow-e2a2c5ca\.png /m);
  const pages = [
    'public/stow/index.html',
    'public/mijiabar/index.html',
    'public/octoshot/en/index.html',
    'public/agentkey/index.html',
    'public/letterbee/index.html',
    'src/data/site.ts',
    'src/components/ProductStage.astro',
  ];
  for (const page of pages) {
    assert.doesNotMatch(text(page), /\/media\/stow-squirrel-440\.webp/, page);
  }
  assert.match(text('public/stow/index.html'), /0\.1\.27/);
  assert.match(text('public/mijiabar/index.html'), /0\.1\.16/);
  assert.match(text('public/octoshot/en/index.html'), /0\.3\.3/);
});

test('a published sized WebP matches the width in its name', async () => {
  const record = JSON.parse(text('src/data/sized-images.json'));
  const sample = record.made['stow-squirrel'][296];
  const meta = await sharp(read(`public${sample.url}`)).metadata();
  assert.equal(meta.width, 296);
  assert.equal(meta.format, 'webp');
  assert.equal(sample.bytes, read(`public${sample.url}`).length);
});

test('pages show the approved logo at a readable size, and old logo addresses still answer', async () => {
  const urls = Object.fromEntries(
    [...text('src/data/brand-urls.ts').matchAll(/(\w+): '([^']+)'/g)].map((match) => [match[1], match[2]]),
  );
  for (const [name, url] of Object.entries(urls)) {
    const hash = createHash('sha256').update(read(`public${url}`)).digest('hex');
    assert.equal(url.includes(`-${hash.slice(0, 8)}.`), true, `${name} ${url}`);
  }
  for (const name of ['mark80', 'lockup840', 'lockupDark840', 'icon96']) {
    assert.equal((await sharp(read(`public${urls[name]}`)).metadata()).hasAlpha, true, name);
  }
  const share = await sharp(read(`public${urls.share}`)).metadata();
  assert.deepEqual([share.width, share.height], [1200, 630]);

  const redirects = text('public/_redirects');
  assert.equal(redirects.includes(`/favicon.svg ${urls.icon96} 301`), true);
  assert.equal(redirects.includes(`/brand/mark-64.webp ${urls.mark80} 301`), true);
  assert.equal(redirects.includes(`/brand/og-1200x630.png ${urls.share} 301`), true);

  for (const page of ['src/layouts/Base.astro', 'src/pages/index.astro']) {
    assert.match(text(page), /rel="icon" href=\{brand\.icon32\}/, page);
    assert.doesNotMatch(text(page), /\/favicon\.svg|og-1200x630/, page);
  }
  for (const page of ['stow', 'mijiabar', 'octoshot/zh', 'octoshot/en', 'mimbird', 'agentkey', 'splatty', 'letterbee', 'clipboard', 'pdf-reader', 'jiyi-mianbao']) {
    const html = text(`public/${page}/index.html`);
    assert.equal(html.includes(`<img src="${urls.mark40}" srcset="${urls.mark40} 1x, ${urls.mark80} 2x" alt="" width="40" height="40">`), true, page);
  }
});

test('the full logo is the same size and shape on light and dark pages', async () => {
  const urls = Object.fromEntries(
    [...text('src/data/brand-urls.ts').matchAll(/(\w+): '([^']+)'/g)].map((match) => [match[1], match[2]]),
  );
  const alpha = (url) => sharp(read(`public${url}`)).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  const [light, dark] = await Promise.all([alpha(urls.lockup840), alpha(urls.lockupDark840)]);
  assert.deepEqual([dark.info.width, dark.info.height], [light.info.width, light.info.height]);
  assert.equal(light.data.equals(dark.data), true, 'the two versions must have the same outline');

  // A theme may swap the drawing. It may not pad, resize, or frame it.
  const css = text('src/styles/global.css').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, selector, body] of css.matchAll(/([^{}]*(?:data-theme|on-dark)[^{}]*)\{([^{}]*)\}/g)) {
    if (!/lockup|welcome-mark|about-mark/.test(selector)) continue;
    assert.match(body.trim(), /^display: (none|block);$/, selector.trim());
  }
});

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { hashedUrl, nextPublishedUrl, readPublishedUrls } from '../scripts/mascot-urls.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url));
const text = (path) => read(path).toString('utf8');

test('a published mascot URL changes only when the bytes change', () => {
  const same = Buffer.from('same-art');
  assert.equal(
    nextPublishedUrl({
      previousUrl: '/media/stow-squirrel-440.webp',
      previousBytes: same,
      nextBytes: same,
      stem: 'stow-squirrel-440',
      ext: 'webp',
      hashLen: 8,
    }),
    '/media/stow-squirrel-440.webp',
  );
  const next = Buffer.from('new-art');
  const url = nextPublishedUrl({
    previousUrl: '/media/h/stow-squirrel-220-d01b53e4.webp',
    previousBytes: same,
    nextBytes: next,
    stem: 'stow-squirrel-220',
    ext: 'webp',
    hashLen: 8,
  });
  assert.equal(url, hashedUrl('stow-squirrel-220', 'webp', next, 8));
  assert.notEqual(url, '/media/h/stow-squirrel-220-d01b53e4.webp');
  assert.match(url, /^\/media\/h\/stow-squirrel-220-[0-9a-f]{8}\.webp$/);
});

test('pages request the approved squirrel and swallow bytes under new names', () => {
  const urls = readPublishedUrls(text('src/data/mascot-urls.ts'));
  const expected = {
    stowPng: ['/media/h/stow-squirrel-5020f357.png', '5020f357'],
    stow220: ['/media/h/stow-squirrel-220-d01b53e4.webp', 'd01b53e4'],
    stow440: ['/media/h/stow-squirrel-440-125af271.webp', '125af271'],
    swallowPng: ['/media/h/mijiabar-swallow-e2a2c5ca.png', 'e2a2c5ca'],
    swallow190: ['/media/h/mijiabar-swallow-190-17e8a13dc3b5.webp', '17e8a13dc3b5'],
    swallow380: ['/media/mijiabar-swallow-380.webp', '4120eb91'],
  };
  for (const [key, [url, prefix]] of Object.entries(expected)) {
    assert.equal(urls[key], url, key);
    const hash = createHash('sha256').update(read(`public${url}`)).digest('hex');
    assert.equal(hash.startsWith(prefix), true, `${url} ${hash}`);
  }
  // The stable names still exist, so a redirect that fails closed is not a 404.
  for (const file of [
    'public/media/stow-squirrel.png',
    'public/media/stow-squirrel-220.webp',
    'public/media/stow-squirrel-440.webp',
    'public/media/mijiabar-swallow.png',
    'public/media/mijiabar-swallow-190.webp',
  ]) {
    assert.equal(read(file).length > 0, true, file);
  }
  const redirects = text('public/_redirects');
  for (const [from, to] of [
    ['/media/stow-squirrel.svg', urls.stowPng],
    ['/media/stow-squirrel.png', urls.stowPng],
    ['/media/stow-squirrel-220.webp', urls.stow220],
    ['/media/stow-squirrel-440.webp', urls.stow440],
    ['/media/mijiabar-swallow.svg', urls.swallowPng],
    ['/media/mijiabar-swallow.png', urls.swallowPng],
    ['/media/mijiabar-swallow-190.webp', urls.swallow190],
  ]) {
    assert.match(redirects, new RegExp(`^${from.replaceAll('/', '\\/')} ${to.replaceAll('/', '\\/')} 301$`, 'm'), from);
  }
  for (const page of ['public/stow/index.html', 'public/mijiabar/index.html', 'public/mijiabar/zh-CN.html', 'public/mijiabar/zh-TW.html']) {
    const html = text(page);
    assert.doesNotMatch(html, /src="\/media\/stow-squirrel\.png"|src="\/media\/stow-squirrel-220\.webp"/, page);
    assert.doesNotMatch(html, /src="\/media\/mijiabar-swallow\.png"|src="\/media\/mijiabar-swallow-190\.webp"/, page);
    assert.doesNotMatch(html, /扁平几何|Flat geometric/, page);
  }
  assert.match(text('public/stow/index.html'), /\/media\/h\/stow-squirrel-148-/);
  assert.match(text('public/stow/index.html'), /\/media\/h\/stow-squirrel-296-/);
  assert.doesNotMatch(text('public/stow/index.html'), new RegExp(`src="${urls.stowPng.replaceAll('/', '\\/')}"`));
  assert.match(text('public/mijiabar/index.html'), /\/media\/h\/mijiabar-swallow-148-/);
  assert.match(text('public/mijiabar/zh-CN.html'), /\/media\/h\/mijiabar-swallow-148-/);
  assert.match(text('public/mijiabar/zh-TW.html'), /\/media\/h\/mijiabar-swallow-148-/);
  assert.doesNotMatch(text('public/mijiabar/index.html'), new RegExp(`src="${urls.swallowPng.replaceAll('/', '\\/')}"`));
  assert.doesNotMatch(text('public/mijiabar/zh-CN.html'), new RegExp(`src="${urls.swallowPng.replaceAll('/', '\\/')}"`));
  assert.doesNotMatch(text('public/mijiabar/zh-TW.html'), new RegExp(`src="${urls.swallowPng.replaceAll('/', '\\/')}"`));
  assert.match(text('public/_headers'), /\/media\/h\/\*[\s\S]*immutable/);
  const stable440 = createHash('sha256').update(read('public/media/stow-squirrel-440.webp')).digest('hex');
  const published440 = createHash('sha256').update(read(`public${urls.stow440}`)).digest('hex');
  assert.equal(published440, '125af27165575f60b32c364a2f68e439ad94f09fe5e3b7ae6f186af8e46b3d30');
  assert.equal(stable440, published440);
  assert.doesNotMatch(text('src/data/mascot-urls.ts'), /webp440: '\/media\/stow-squirrel-440\.webp'/);
  assert.doesNotMatch(text('src/components/ProductStage.astro'), /\/media\/stow-squirrel-440\.webp/);
  assert.doesNotMatch(text('public/stow/index.html'), /\/media\/stow-squirrel-440\.webp|\/media\/stow-squirrel-220\.webp|\/media\/stow-squirrel\.png/);
});

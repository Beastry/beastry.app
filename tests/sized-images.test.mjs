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
  assert.match(text('public/stow/index.html'), /v0\.1\.13|0\.1\.13/);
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

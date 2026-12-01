import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { productAliases, productAliasLocation, productAliasStatus } from '../src/lib/product-paths.ts';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const live = [
  '/stow/',
  '/mijiabar/',
  '/mijiabar/zh-CN',
  '/octoshot/',
  '/octoshot/zh/',
  '/octoshot/en/',
  '/letterbee/',
  '/agentkey/',
  '/splatty/',
  '/clipboard/',
  '/pdf-reader/',
  '/jiyi-mianbao/',
];

test('language-prefixed product guesses redirect to the live page for that language', () => {
  assert.equal(productAliasStatus, 301);
  assert.equal(productAliasLocation('/zh/stow'), '/stow/');
  assert.equal(productAliasLocation('/zh/stow/'), '/stow/');
  assert.equal(productAliasLocation('/en/stow'), '/stow/');
  assert.equal(productAliasLocation('/zh/mijiabar'), '/mijiabar/zh-CN');
  assert.equal(productAliasLocation('/en/mijiabar/'), '/mijiabar/');
  assert.equal(productAliasLocation('/zh/octoshot'), '/octoshot/zh/');
  assert.equal(productAliasLocation('/en/octoshot/'), '/octoshot/en/');
  assert.equal(productAliasLocation('/mijiabar/zh'), '/mijiabar/zh-CN');
  assert.equal(productAliasLocation('/mijiabar/en'), '/mijiabar/');
  assert.equal(productAliasLocation('/octoshot/zh-CN'), '/octoshot/zh/');
  assert.equal(productAliasLocation('/stow/zh'), '/stow/');
  for (const path of live) assert.equal(productAliasLocation(path), null, path);
});

test('the Pages redirect file contains each alias and does not retarget a live URL', () => {
  const redirects = read('public/_redirects');
  for (const alias of productAliases) {
    assert.match(
      redirects,
      new RegExp(`^${alias.from} ${alias.to.replaceAll('/', '\\/')} ${productAliasStatus}$`, 'm'),
      alias.from,
    );
  }
  for (const path of live) {
    assert.equal(redirects.split('\n').some((line) => line.startsWith(`${path} `)), false, path);
  }
  assert.match(read('public/_routes.json'), /"\/zh\/\*"/);
});

test('product intro pages share a works rail and a details rail', () => {
  const pages = [
    ['public/stow/index.html', '/en', '/stow/'],
    ['public/mijiabar/index.html', '/en', '/mijiabar/'],
    ['public/mijiabar/zh-CN.html', '/zh', '/mijiabar/zh-CN'],
    ['public/octoshot/en/index.html', '/en', '/octoshot/en/'],
    ['public/octoshot/zh/index.html', '/zh', '/octoshot/zh/'],
    ['public/letterbee/index.html', '/zh', '/letterbee/'],
    ['public/agentkey/index.html', '/zh', '/agentkey/'],
    ['public/splatty/index.html', '/zh', '/splatty/'],
    ['public/clipboard/index.html', '/zh', '/clipboard/'],
    ['public/pdf-reader/index.html', '/zh', '/pdf-reader/'],
    ['public/jiyi-mianbao/index.html', '/zh', '/jiyi-mianbao/'],
  ];
  for (const [path, home, current] of pages) {
    const html = read(path);
    assert.match(html, /product-frame\.css/, path);
    assert.match(html, /product-frame\.js/, path);
    assert.match(html, /class="beastry-rail"/, path);
    assert.match(html, /class="beastry-details"/, path);
    assert.match(html, new RegExp(`class="beastry-home"[^>]*href="${home}"`), path);
    assert.match(html, new RegExp(`href="${current}"[^>]*aria-current="page"|aria-current="page"[^>]*href="${current}"`), path);
    assert.doesNotMatch(html, /apple-logo|Apple logo/i, path);
  }
  assert.match(read('public/stow/index.html'), /class="stow-lang"/);
  assert.match(read('public/stow/index.html'), /href="\/zh"/);
  assert.match(read('public/stow/index.html'), /class="beastry-rail-label">Works</);
  assert.match(read('public/mijiabar/zh-CN.html'), /class="beastry-rail-label">作品</);
  assert.match(read('public/octoshot/zh/index.html'), /class="beastry-rail-label">作品</);
});

test('the works rail is a tick list on the page, not a filled sidebar slab', () => {
  const css = read('public/brand/product-frame.css');
  assert.match(css, /text-transform:\s*none/);
  assert.doesNotMatch(css, /text-transform:\s*uppercase/);
  assert.match(css, /a\[aria-current="page"\]::before \{[^}]*var\(--beastry-bar/);
  assert.doesNotMatch(css, /inset 3px 0 0/);
  assert.doesNotMatch(css, /Canvas 92%, CanvasText 8%/);
  assert.match(css, /translate: 1px 0/);
  assert.match(css, /scale\(1\.05\)/);
  assert.match(css, /translateY\(-2px\)/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*translate: none/);
  assert.doesNotMatch(css, /beastry-rail nav a:hover \{[^}]*CanvasText 8%/);
  for (const path of [
    'public/stow/index.html',
    'public/mijiabar/index.html',
    'public/mijiabar/zh-CN.html',
    'public/octoshot/en/index.html',
    'public/octoshot/zh/index.html',
  ]) {
    const rail = read(path).match(/<aside class="beastry-rail"[\s\S]*?<\/aside>/)?.[0] ?? '';
    assert.match(rail, />Stow</, path);
    assert.match(rail, />MijiaBar</, path);
    assert.match(rail, />Octoshot</, path);
    assert.equal((rail.match(/<nav[\s\S]*?<\/nav>/)?.[0].match(/<a /g) ?? []).length, 3, path);
  }
});

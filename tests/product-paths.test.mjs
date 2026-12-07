import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { productAliases, productAliasLocation, productAliasStatus } from '../src/lib/product-paths.ts';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const live = [
  '/stow/',
  '/mijiabar/',
  '/mijiabar/zh-CN',
  '/mijiabar/zh-TW',
  '/octoshot/',
  '/octoshot/zh/',
  '/octoshot/en/',
  '/letterbee/',
  '/zh/letterbee',
  '/zh/letterbee/',
  '/en/letterbee',
  '/en/letterbee/',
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
  assert.equal(productAliasLocation('/mijiabar/zh-tw'), '/mijiabar/zh-TW');
  assert.equal(productAliasLocation('/mijiabar/zh-tw/'), '/mijiabar/zh-TW');
  assert.equal(productAliasLocation('/mijiabar/zh-TW/'), '/mijiabar/zh-TW');
  assert.equal(productAliasLocation('/mijiabar/zh-TW'), null);
  assert.equal(productAliasLocation('/octoshot/zh-CN'), '/octoshot/zh/');
  assert.equal(productAliasLocation('/stow/zh'), '/stow/');
  assert.equal(productAliasLocation('/zh/letterbee'), null);
  assert.equal(productAliasLocation('/zh/letterbee/'), null);
  assert.equal(productAliasLocation('/en/letterbee'), null);
  assert.equal(productAliasLocation('/en/letterbee/'), null);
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
  assert.doesNotMatch(redirects, /^\/(?:zh|en)\/letterbee\/? \/letterbee\/ 301$/m);
  assert.match(read('public/_routes.json'), /"\/zh\/\*"/);
});

test('product intro pages share a works rail and a details rail', () => {
  const pages = [
    ['public/stow/index.html', '/en', '/stow/'],
    ['public/mijiabar/index.html', '/en', '/mijiabar/'],
    ['public/mijiabar/zh-CN.html', '/zh', '/mijiabar/zh-CN'],
    ['public/mijiabar/zh-TW.html', '/zh', '/mijiabar/zh-TW'],
    ['public/octoshot/en/index.html', '/en', '/octoshot/en/'],
    ['public/octoshot/zh/index.html', '/zh', '/octoshot/zh/'],
    ['public/letterbee/index.html', '/zh', '/letterbee/'],
    ['public/zh/letterbee/index.html', '/zh', '/zh/letterbee/'],
    ['public/en/letterbee/index.html', '/en', '/en/letterbee/'],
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
  assert.match(read('public/mijiabar/zh-TW.html'), /class="beastry-rail-label">作品</);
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
  const order = ['Stow', 'MijiaBar', 'Octoshot', 'AgentKey', 'Splatty', 'LetterBee', 'clipboard', 'pdf-reader', '记忆面包'];
  const rails = [
    ['public/stow/index.html', 'en'],
    ['public/mijiabar/index.html', 'en'],
    ['public/mijiabar/zh-CN.html', 'zh'],
    ['public/mijiabar/zh-TW.html', 'zh'],
    ['public/octoshot/en/index.html', 'en'],
    ['public/octoshot/zh/index.html', 'zh'],
    ['public/agentkey/index.html', 'zh'],
    ['public/splatty/index.html', 'zh'],
    ['public/clipboard/index.html', 'zh'],
    ['public/pdf-reader/index.html', 'zh'],
    ['public/jiyi-mianbao/index.html', 'zh'],
    ['public/letterbee/index.html', 'zh'],
    ['public/zh/letterbee/index.html', 'zh'],
    ['public/en/letterbee/index.html', 'en'],
  ];
  for (const [path, lang] of rails) {
    const rail = read(path).match(/<aside class="beastry-rail"[\s\S]*?<\/aside>/)?.[0] ?? '';
    const nav = rail.match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? '';
    const names = [...nav.matchAll(/>([^<]+)<\/a>/g)].map((match) => match[1]);
    assert.deepEqual(names, order, path);
    assert.match(nav, /src="\/stow\/favicon\.svg"/, path);
    assert.match(nav, /src="\/media\/h\/mijiabar-icon-28-/, path);
    assert.match(nav, /src="\/octoshot\/brand\/logo\.svg"/, path);
    assert.match(nav, /src="\/media\/h\/agentkey-icon-28-/, path);
    assert.match(nav, /src="\/media\/h\/splatty-icon-28-/, path);
    assert.match(nav, /src="\/media\/h\/letterbee-icon-28-/, path);
    assert.match(nav, /src="\/media\/h\/clipboard-icon-28-/, path);
    assert.match(nav, /src="\/media\/h\/pdf-reader-icon-28-/, path);
    assert.match(nav, /src="\/media\/h\/jiyi-icon-28-/, path);
    assert.doesNotMatch(nav, /src="\/mijiabar\/assets\/icon\.png"/, path);
    assert.doesNotMatch(nav, /src="\/media\/[a-z-]+-icon\.png"/, path);
    assert.doesNotMatch(nav, /squirrel|swallow|owl|chameleon|kangaroo|bookworm|elephant|yijiang|letterbee\.png/, path);
    const letterbee = lang === 'en' ? '/en/letterbee/' : path.endsWith('public/letterbee/index.html') ? '/letterbee/' : '/zh/letterbee/';
    assert.match(nav, new RegExp(`href="${letterbee.split('/').join('\\/')}"`), path);
    if (lang === 'en') {
      assert.match(nav, /href="\/mijiabar\/"/, path);
      assert.match(nav, /href="\/octoshot\/en\/"/, path);
    } else {
      const mijiabar = path.endsWith('zh-TW.html') ? '/mijiabar/zh-TW' : '/mijiabar/zh-CN';
      assert.match(nav, new RegExp(`href="${mijiabar.split('/').join('\\/')}"`), path);
      assert.match(nav, /href="\/octoshot\/zh\/"/, path);
    }
  }
});

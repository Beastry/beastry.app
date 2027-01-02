import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { stalePages, productPages } from '../scripts/product-pages.mjs';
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
  '/mimbird/',
  '/mimbird/en/',
  '/agentkey/',
  '/splatty/',
  '/clipboard/',
  '/pdf-reader/',
  '/jiyi-mianbao/',
  '/agentkey/en/',
  '/splatty/en/',
  '/clipboard/en/',
  '/pdf-reader/en/',
  '/jiyi-mianbao/en/',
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
  assert.equal(productAliasLocation('/zh/mimbird'), '/mimbird/');
  assert.equal(productAliasLocation('/en/mimbird/'), '/mimbird/en/');
  assert.equal(productAliasLocation('/zh/agentkey'), '/agentkey/');
  assert.equal(productAliasLocation('/en/agentkey'), '/agentkey/en/');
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
    ['public/mimbird/index.html', '/zh', '/mimbird/'],
    ['public/agentkey/index.html', '/zh', '/agentkey/'],
    ['public/splatty/index.html', '/zh', '/splatty/'],
    ['public/clipboard/index.html', '/zh', '/clipboard/'],
    ['public/pdf-reader/index.html', '/zh', '/pdf-reader/'],
    ['public/jiyi-mianbao/index.html', '/zh', '/jiyi-mianbao/'],
    ...['mimbird', 'agentkey', 'splatty', 'clipboard', 'pdf-reader', 'jiyi-mianbao'].map((slug) => [
      `public/${slug}/en/index.html`, '/en', `/${slug}/en/`,
    ]),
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
  // Stow has no Chinese page, so 中文 opens its entry in the Chinese list of works, not the home page.
  assert.match(read('public/stow/index.html'), /href="\/zh\/projects#stow">中文</);
  assert.match(read('src/components/ProjectRow.astro'), /id=\{product\.slug\}/);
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
  // Icons in the rail stay their size on hover. Only the row moves, by a pixel.
  assert.doesNotMatch(css, /scale\(1\.05\)/);
  assert.match(css, /translateY\(-2px\)/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*translate: none/);
  assert.doesNotMatch(css, /beastry-rail nav a:hover \{[^}]*CanvasText 8%/);
  const order = ['Stow', 'MijiaBar', 'Octoshot', 'Mimbird', 'AgentKey', 'Splatty', 'LetterBee', 'clipboard', 'pdf-reader', '记忆面包'];
  const rails = [
    ['public/stow/index.html', 'en'],
    ['public/mijiabar/index.html', 'en'],
    ['public/mijiabar/zh-CN.html', 'zh'],
    ['public/mijiabar/zh-TW.html', 'zh'],
    ['public/octoshot/en/index.html', 'en'],
    ['public/octoshot/zh/index.html', 'zh'],
    ['public/mimbird/index.html', 'zh'],
    ['public/mimbird/en/index.html', 'en'],
    ['public/agentkey/index.html', 'zh'],
    ['public/splatty/index.html', 'zh'],
    ['public/clipboard/index.html', 'zh'],
    ['public/pdf-reader/index.html', 'zh'],
    ['public/jiyi-mianbao/index.html', 'zh'],
    ['public/letterbee/index.html', 'zh'],
    ['public/zh/letterbee/index.html', 'zh'],
    ['public/en/letterbee/index.html', 'en'],
    ['public/agentkey/en/index.html', 'en'],
    ['public/splatty/en/index.html', 'en'],
    ['public/clipboard/en/index.html', 'en'],
    ['public/pdf-reader/en/index.html', 'en'],
    ['public/jiyi-mianbao/en/index.html', 'en'],
  ];
  for (const [path, lang] of rails) {
    const rail = read(path).match(/<aside class="beastry-rail"[\s\S]*?<\/aside>/)?.[0] ?? '';
    const nav = rail.match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? '';
    const names = [...nav.matchAll(/>([^<]+)<\/a>/g)].map((match) => match[1]);
    assert.deepEqual(names, order, path);
    assert.match(nav, /src="\/stow\/favicon\.svg"/, path);
    assert.match(nav, /src="\/media\/h\/mijiabar-icon-28-/, path);
    assert.match(nav, /src="\/octoshot\/brand\/logo\.svg"/, path);
    assert.match(nav, /src="\/media\/h\/mimbird-icon-[0-9a-f]{8}\.svg"/, path);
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
      for (const slug of ['mimbird', 'agentkey', 'splatty', 'clipboard', 'pdf-reader', 'jiyi-mianbao']) {
        assert.equal(nav.includes(`href="/${slug}/en/"`), true, `${path} ${slug}`);
      }
    } else {
      const mijiabar = path.endsWith('zh-TW.html') ? '/mijiabar/zh-TW' : '/mijiabar/zh-CN';
      assert.match(nav, new RegExp(`href="${mijiabar.split('/').join('\\/')}"`), path);
      assert.match(nav, /href="\/octoshot\/zh\/"/, path);
    }
  }
});

test('the shared parts of every product page are the ones the script writes', () => {
  assert.deepEqual(stalePages(), [], 'run node scripts/product-pages.mjs');
  const pages = [...productPages()];
  assert.equal(pages.length, 35);
  for (const [file, html] of pages) {
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${file} h1`);
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
    levels.forEach((level, index) => assert.ok(index === 0 || level <= levels[index - 1] + 1, `${file} skips to h${level}`));
    assert.equal(html.match(/class="beastry-rail"/g)?.length, 1, file);
    assert.equal(html.match(/class="beastry-bar(?: beastry-bar-plain)?"/g)?.length, 1, file);
    assert.equal(html.match(/<footer/g)?.length, 1, file);
    assert.match(html, /<meta name="theme-color" content="#fff6ee" media="\(prefers-color-scheme: light\)">/, file);
    assert.match(html, /<meta name="theme-color" content="#2a2421" media="\(prefers-color-scheme: dark\)">/, file);
    // Files under /brand/ are cached for a week, so each address carries the hash of the file.
    for (const name of ['product-frame.css', 'product-theme.js', 'product-frame.js']) {
      const hash = createHash('sha256').update(read(`public/brand/${name}`)).digest('hex').slice(0, 8);
      assert.equal(html.includes(`/brand/${name}?v=${hash}"`), true, `${file} ${name}`);
    }
    // The saved light or dark choice is applied after the styles it switches.
    assert.ok(html.lastIndexOf('<link rel="stylesheet"') < html.indexOf('product-theme.js'), file);
  }
});

test('product pages use the colours of the main site', () => {
  const block = (css, start) => css.slice(css.indexOf(start), css.indexOf('}', css.indexOf(start)));
  const value = (css, name) => css.match(new RegExp(`--${name}: (#[0-9a-f]+);`))?.[1];
  const site = read('src/styles/global.css');
  const frame = read('public/brand/product-frame.css');
  const light = [block(site, ':root {'), block(frame, 'body.beastry-with-rail {')];
  const pairs = [['bg', 'ground'], ['ink', 'ink'], ['muted', 'muted'], ['line', 'rule'], ['plate', 'plate'], ['bg-elev', 'raised']];
  for (const [ours, theirs] of pairs) {
    assert.ok(value(light[0], ours), ours);
    assert.equal(value(light[1], theirs), value(light[0], ours), ours);
  }
  // Dark is the same, except that a raised surface is lighter here, to stand out on a plate.
  const dark = [block(site, ":root[data-theme='dark'] {"), block(frame, '@media (prefers-color-scheme: dark) {')];
  for (const [ours, theirs] of pairs.slice(0, 5)) {
    assert.ok(value(dark[0], ours), ours);
    assert.equal(value(dark[1], theirs), value(dark[0], ours), `dark ${ours}`);
  }
});

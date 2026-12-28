import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('Stow page keeps the stable download and the latest-release refresh', () => {
  const html = read('public/stow/index.html');
  assert.equal(html.split('href="/download/stow"').length - 1, 4);
  assert.doesNotMatch(html, /href="https:\/\/github\.com\/Beastry\/stow\/releases\/download\//);
  assert.match(html, /fetch\('https:\/\/api\.github\.com\/repos\/Beastry\/stow\/releases\/latest'\)/);
  assert.match(html, /const filename = `Stow-\$\{tag\.slice\(1\)\}\.dmg`;/);
  assert.match(html, /asset\.state === 'uploaded'/);
  assert.match(html, /The existing links remain usable/);
  assert.doesNotMatch(html, /docs\/roadmap\.html/);
  assert.doesNotMatch(html, /docs\/readme\.html/);
  assert.match(html, /class="beastry-bar-menu"/);
  assert.match(html, /id="around"/);
  assert.match(html, /brew install --cask beastry\/tap\/stow/);
  assert.match(html, /class="stage hero-stage"/);
  assert.match(html, /id="tour"/);
  assert.doesNotMatch(html, /beastry\.github\.io/);
  assert.match(html, /Signed and notarized/);
  assert.doesNotMatch(html, /\{\{REPO_URL\}\}/);
  assert.doesNotMatch(html, /docs\/developing\.html/);
  assert.match(read('public/stow/favicon.svg'), /#F2A057/);
  assert.doesNotMatch(read('public/stow/favicon.svg'), /logo-lid/);
});

test('MijiaBar pages keep the merged org repo, GPL label, and phone menu', () => {
  for (const path of ['public/mijiabar/index.html', 'public/mijiabar/zh-CN.html', 'public/mijiabar/zh-TW.html']) {
    const html = read(path);
    assert.match(html, /https:\/\/github\.com\/Beastry\/MijiaBar/);
    assert.match(html, /GPL-3\.0-only/);
    assert.doesNotMatch(html, /github\.com\/neardws\/MijiaBar/);
    assert.match(html, /class="beastry-bar-menu"/);
    assert.doesNotMatch(html, /href=""/);
    assert.doesNotMatch(html, /href="#"/);
  }
});

test('MijiaBar language menus can switch to Traditional Chinese on the brand site', () => {
  for (const path of ['public/mijiabar/index.html', 'public/mijiabar/zh-CN.html', 'public/mijiabar/zh-TW.html']) {
    const html = read(path);
    assert.match(html, /hreflang="zh-Hant" href="https:\/\/beastry\.app\/mijiabar\/zh-TW\.html"/, path);
    assert.match(html, /hreflang="zh-Hans" href="https:\/\/beastry\.app\/mijiabar\/zh-CN\.html"/, path);
    assert.match(html, /hreflang="en" href="https:\/\/beastry\.app\/mijiabar\/"/, path);
    assert.match(html, /rel="canonical" href="https:\/\/beastry\.app\/mijiabar\//, path);
    assert.match(html, /property="og:url" content="https:\/\/beastry\.app\/mijiabar\//, path);
    assert.doesNotMatch(html, /www\.neardws\.com\/MijiaBar/, path);
    // The other two languages are in the top bar, and a choice there is remembered (data-lang).
    for (const [lang, href] of [['en', '/mijiabar/'], ['zh-CN', '/mijiabar/zh-CN'], ['zh-TW', '/mijiabar/zh-TW']]) {
      const here = html.includes(`<html lang="${lang}"`);
      assert.equal(new RegExp(`data-lang="${lang}" href="${href}"`).test(html), !here, `${path} ${lang}`);
    }
  }
  assert.match(
    read('public/mijiabar/index.html'),
    /var F=\{"en":"index\.html","zh-CN":"zh-CN\.html","zh-TW":"zh-TW\.html"\}/,
  );
  assert.doesNotMatch(read('public/mijiabar/zh-CN.html'), /var F=/);
  assert.match(read('public/mijiabar/zh-TW.html'), /<html lang="zh-TW"/);
  assert.match(read('public/mijiabar/zh-TW.html'), /property="og:locale" content="zh_TW"/);
  assert.match(read('public/mijiabar/zh-TW.html'), /藍色小屋圖示/);
});

test('Octoshot download fallback and phone menu stay in place', () => {
  const html = read('public/octoshot/zh/index.html');
  assert.match(html, /data-fallback="\/download\/octoshot"/);
  assert.match(html, /href="\/download\/octoshot"/);
  assert.match(html, /\.catch\(\(\)=>\{e\.href=t\}\)/);
  assert.match(html, /class="beastry-bar-menu"/);
  assert.match(html, /href="#features"/);
  const docs = read('public/octoshot/zh/docs/getting-started/index.html');
  assert.match(docs, /href="\/octoshot\/zh\/#faq"/);
  assert.doesNotMatch(docs, /href="#faq"/);
  const license = 'https://github.com/Beastry/Octoshot/blob/main/LICENSE';
  for (const path of ['public/octoshot/zh/index.html', 'public/octoshot/en/index.html']) {
    const page = read(path);
    assert.equal(page.split(license).length - 1, 4);
    assert.match(page, /GPL-3\.0-only/);
    assert.doesNotMatch(page, /MIT/);
  }
});

test('mother-site navigation is Chinese or English, with real destinations', () => {
  const header = read('src/components/Header.astro');
  const layout = read('src/layouts/Base.astro');
  const data = read('src/data/site.ts');
  const css = read('src/styles/global.css');
  for (const href of ['/projects', '/#downloads', '/community', '/about']) {
    assert.match(data, new RegExp(`href: '${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'`));
  }
  assert.match(header, /class="wordmark" href=\{lang \? localize\(lang, '\/'\)/);
  assert.match(read('src/components/Footer.astro'), /id="contact"/);
  assert.match(read('src/pages/[lang]/help.astro'), /bugUrl/);
  assert.doesNotMatch(data, /href: '\/agents'/);
  assert.doesNotMatch(header, /href="\/agents"/);
  assert.match(header, /data-lang-set="zh"/);
  assert.match(header, /data-lang-set="en"/);
  assert.doesNotMatch(header, /data-lang-set="both"/);
  assert.doesNotMatch(header, /中英/);
  // Two separate sites: the switch links to the same page in the other language.
  assert.match(header, /data-keep-lang/);
  assert.match(header, /hreflang=/);
  assert.match(header, /localStorage\.setItem\(/);
  assert.match(header, /document\.cookie/);
  assert.match(header, /SameSite=Lax/);
  assert.match(layout, /rel="alternate"/);
  assert.match(layout, /hreflang: 'x-default'/);
  assert.match(layout, /rel="canonical"/);
  assert.match(layout, /og:image/);
  assert.match(layout, /summary_large_image/);
  const root = read('src/pages/index.astro');
  assert.match(root, /navigator\.languages/);
  assert.match(root, /langStorageKey|beastry-lang/);
  assert.doesNotMatch(layout, /dataset\.lang = 'both'|dataset\.lang = "both"/);
  assert.doesNotMatch(css, /data-lang='both'|data-lang="both"/);
  assert.doesNotMatch(header, /href=""/);
  assert.doesNotMatch(header, /href="#"/);
  assert.match(read('src/pages/[lang]/help.astro'), /bugUrl/);
  assert.match(read('src/pages/[lang]/help.astro'), /suggestUrl/);
  assert.match(read('src/pages/[lang]/community.astro'), /ideaIssue/);
  assert.match(read('src/pages/[lang]/community.astro'), /href=\{localize\(lang, '\/agents'\)\}/);
});

test('pinned downloads and logo files are the sourced ones', () => {
  const data = read('src/data/site.ts');
  assert.match(data, /Stow-0\.1\.26\.dmg/);
  assert.match(data, /MijiaBar-0\.1\.16\.dmg/);
  assert.match(data, /Octoshot-v0\.3\.3-macOS\.dmg/);
  assert.match(data, /\/stow\/favicon\.svg/);
  assert.match(data, /\/mijiabar\/assets\/icon\.png/);
  assert.match(data, /\/octoshot\/brand\/logo\.svg/);
  assert.match(read('src/pages/[lang]/index.astro'), /<Lockup/);
  assert.match(read('src/pages/[lang]/about.astro'), /<Lockup/);
  assert.doesNotMatch(read('src/pages/[lang]/index.astro'), /mascots-row\.jpg/);
  assert.doesNotMatch(read('src/pages/[lang]/about.astro'), /mascots-row\.jpg/);
  assert.match(read('docs/asset-sources.md'), /list-light\.webp/);
  assert.equal(read('public/media/mijiabar-list-light.webp').slice(0, 4), 'RIFF');
});

test('pages do not invent download counts or a forum', () => {
  const blob = [
    'src/pages/[lang]/index.astro',
    'src/pages/[lang]/projects.astro',
    'src/pages/[lang]/help.astro',
    'src/pages/[lang]/community.astro',
    'src/pages/[lang]/agents.astro',
    'src/data/site.ts',
  ]
    .map(read)
    .join('\n');
  assert.doesNotMatch(blob, /下载量|download count|★★|5 星|安全承诺/i);
  assert.match(blob, /没有账号/);
  assert.match(blob, /没有论坛|no forum/i);
});

test('agent page and llms.txt link the files that exist', () => {
  const page = read('src/pages/[lang]/agents.astro');
  const index = read('public/llms.txt');
  const combined = `${page}\n${index}`;
  for (const url of [
    'https://github.com/Beastry/stow/blob/main/AGENTS.md',
    'https://github.com/Beastry/MijiaBar/blob/main/AGENTS.md',
    'https://github.com/Beastry/Splatty/blob/main/CONTRIBUTING.md',
    'https://github.com/Beastry/ideas/issues/new?template=idea.yml',
    'https://beastry.app/en/agents',
    'https://beastry.app/en/projects',
    'https://beastry.app/zh/community',
    'https://beastry.app/zh/help',
    'https://beastry.app/zh/about',
  ]) {
    assert.ok(combined.includes(url), url);
  }
  assert.match(page, /lang="zh-Hans"/);
  assert.match(page, /lang="en"/);
  assert.match(page, /href="\/llms\.txt"/);
  assert.match(page, /没有代理账号/);
  assert.doesNotMatch(combined, /issues\?q=.*good-first-issue|label%3Agood-first-issue/i);
  assert.doesNotMatch(page, /Octoshot\/blob\/main\/AGENTS\.md|AgentKey\/blob\/main\/AGENTS\.md|LetterBee\/blob\/main\/AGENTS\.md/);
  assert.doesNotMatch(index, /<html|<!doctype/i);
  assert.match(read('src/data/site.ts'), /href: '\/mijiabar\/zh-CN'/);
  assert.doesNotMatch(read('src/data/site.ts'), /mijiabar\/zh-CN\.html/);
  assert.match(read('astro.config.mjs'), /\/mijiabar\/zh-CN`/);
  assert.doesNotMatch(read('astro.config.mjs'), /mijiabar\/zh-CN\.html/);
  const community = read('src/pages/[lang]/community.astro');
  assert.match(community, /可接手任务只计入标了 help wanted 或 good first issue 的打开 Issue/);
  assert.doesNotMatch(community, /指标了/);
});

test('both README pages list every work with the words and links of the site', async () => {
  const { products, productHref } = await import('../src/data/site.ts');
  for (const [path, lang] of [['README.md', 'zh'], ['README.en.md', 'en']]) {
    const text = read(path);
    for (const product of products) {
      const summary = lang === 'zh' ? product.summaryZh : product.summaryEn;
      assert.equal(text.includes(summary), true, `${path} ${product.slug} summary`);
      assert.equal(text.includes(`href="https://beastry.app${productHref(product, lang)}"`), true, `${path} ${product.slug} link`);
      assert.equal(text.includes(`href="https://beastry.app/download/${product.slug}"`), Boolean(product.download), `${path} ${product.slug} download`);
    }
    assert.match(text, lang === 'zh' ? /非官方，与小米公司无关/ : /Not affiliated with Xiaomi/, path);
    assert.match(text, lang === 'zh' ? /尚未经过安全审计/ : /has not been security-audited/, path);
    assert.equal(text.match(lang === 'zh' ? /暂定名/g : /Temporary name/g).length, 2, path);
    for (const [, file] of text.matchAll(/(?:src|srcset)="([^"]+)"/g)) assert.ok(readFileSync(new URL(`../${file}`, import.meta.url)).length, file);
  }
});

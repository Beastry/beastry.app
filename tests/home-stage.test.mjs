import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('homepage says what Beastry is in plain words, with a manual product stage', () => {
  const page = read('src/pages/[lang]/index.astro');
  const stage = read('src/components/ProductStage.astro');
  const css = read('src/styles/global.css');
  // The opening names the thing on offer and who makes it, in both languages.
  assert.match(page, /<h1>[\s\S]*免费开源的<br \/>Mac 小工具。[\s\S]*Small Mac apps,<br \/>free and open source\.[\s\S]*<\/h1>/);
  assert.match(page, /Beastry 是一个开源软件社区/);
  assert.match(page, /Beastry is an open-source software community/);
  // Ideas go to GitHub, which does need an account.
  assert.match(page, /需要一个 GitHub 账号/);
  assert.match(page, /you need a GitHub account/);
  assert.match(page, /<Lockup\s+class="welcome-mark"/);
  assert.match(page, /href="#downloads"/);
  assert.match(page, /href=\{localize\(lang, '\/community'\)\}/);
  assert.match(page, /ideaIssue/);
  assert.match(page, /不用在本站注册账号/);
  assert.doesNotMatch(page, /待确认|proposal pending/i);
  assert.doesNotMatch(stage, /待确认|proposal pending|setInterval|autoplay/i);
  assert.match(stage, /data-stage/);
  assert.match(stage, /aria-live="polite"/);
  assert.match(stage, /setAttribute\('inert'/);
  assert.match(stage, /prefers-reduced-motion/);
  assert.match(stage, /touch-action: pan-y|pointerdown/);
  assert.match(stage, /stopPropagation/);
  assert.match(css, /touch-action:\s*pan-y/);
  assert.match(css, /prefers-reduced-motion[\s\S]*\.stage-track/);
  const mascots = read('src/data/mascot-urls.ts');
  assert.match(stage, /stowSquirrel\.webp220/);
  assert.match(stage, /stowSquirrel\.webp440/);
  assert.match(stage, /mijiabarSwallow\.webp190/);
  assert.match(stage, /mijiabarSwallow\.webp380/);
  assert.match(mascots, /\/media\/h\/stow-squirrel-5020f357\.png/);
  assert.match(mascots, /\/media\/h\/stow-squirrel-220-d01b53e4\.webp/);
  assert.match(mascots, /\/media\/h\/stow-squirrel-440-125af271\.webp/);
  assert.doesNotMatch(mascots, /webp440: '\/media\/stow-squirrel-440\.webp'/);
  assert.match(mascots, /\/media\/h\/mijiabar-swallow-e2a2c5ca\.png/);
  assert.match(mascots, /\/media\/h\/mijiabar-swallow-190-17e8a13dc3b5\.webp/);
  assert.match(mascots, /\/media\/mijiabar-swallow-380\.webp/);
  assert.match(stage, /\/media\/octoshot-yijiang\.png/);
  assert.doesNotMatch(stage, /扁平几何|Flat geometric/);
  const data = read('src/data/site.ts');
  for (const file of [
    '/stow/assets/grid-light.webp',
    '/media/mijiabar-list-light.webp',
    '/media/h/octoshot-zh-hero-home-640-cab055ec.webp',
    '/media/h/octoshot-en-hero-home-640-6f423218.webp',
    'Stow-0.1.27.dmg',
    'MijiaBar-0.1.16.dmg',
    'Octoshot-v0.3.3-macOS.dmg',
  ]) {
    assert.match(data, new RegExp(file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
  assert.match(stage, /product\.shot/);
  assert.match(stage, /shot\.srcEn/);
  assert.match(stage, /lang === 'en' && shot\.srcEn \? shot\.srcEn : shot\.src/);
  assert.match(stage, /file\.href/);
  assert.match(stage, /data-pinned=/);
  assert.match(stage, /data-release/);
  assert.match(stage, /data-release-version/);
  assert.match(stage, /stage-facts/);
  assert.match(stage, /file\.osZh/);
  assert.match(stage, /file\.chipZh/);
  assert.match(css, /stage-slide:not\(\.is-active\) \.stage-download/);
  assert.match(css, /data-moving\] \.stage-download/);
  // The picture is the only thing in the stage that moves on hover, and only a hair.
  assert.match(css, /\.stage-slide\.is-active:hover \.stage-shot \{\s*scale: 1\.012;/);
  assert.doesNotMatch(css, /stage-slide\.is-active:hover \{/);
  assert.match(css, /cubic-bezier\(0\.4, 0, 0\.2, 1\)/);
  assert.match(css, /stage-slide\.is-active:hover \.stage-shot \{\s*scale: 1 !important/);
  assert.match(stage, /dataset\.moving/);
  assert.match(data, /macOS 26 或更高/);
  assert.match(data, /正式版仅 Apple 芯片/);
  assert.doesNotMatch(stage, /stage-hint|左右滑动|不锁定页面滚动/);
  assert.match(stage, /fetchpriority/);
  assert.match(read('docs/asset-sources.md'), /this website only/);
  assert.match(read('docs/asset-sources.md'), /stow-squirrel\.png/);
  assert.match(read('docs/asset-sources.md'), /Preview drawing/);
  assert.match(read('docs/asset-sources.md'), /still the blue house/);
  assert.match(read('public/stow/index.html'), /beastry-mascot-card/);
  assert.match(read('public/stow/index.html'), /Stow’s squirrel/);
  assert.match(read('public/stow/index.html'), /Peek first\. Unpack when you’re sure\./);
  assert.match(read('public/stow/index.html'), /favicon\.svg/);
  assert.match(read('public/mijiabar/index.html'), /beastry-mascot-card/);
  assert.match(read('public/mijiabar/index.html'), /Home stuff—tap me\./);
  assert.match(read('public/mijiabar/index.html'), /blue house icon/);
  assert.match(read('public/mijiabar/zh-CN.html'), /蓝色小屋图标/);
  assert.match(read('public/mijiabar/zh-TW.html'), /藍色小屋圖示/);
  assert.match(read('public/mijiabar/index.html'), /assets\/icon\.png/);
  assert.match(read('public/mijiabar/zh-CN.html'), /assets\/icon\.png/);
  assert.match(read('public/mijiabar/zh-TW.html'), /assets\/icon\.png/);
  assert.match(read('public/mijiabar/index.html'), /rel="icon"[^>]*href="\/mijiabar\/assets\/icon\.png"/);
  assert.match(data, /octoshot-zh-hero-home-640-/);
  assert.match(data, /octoshot-en-hero-home-640-/);
  assert.match(data, /srcsetEn:/);
  assert.doesNotMatch(read('public/mijiabar/index.html'), /mijiabar-swallow-icon/);
  assert.doesNotMatch(read('public/mijiabar/zh-CN.html'), /mijiabar-swallow-icon/);
  assert.doesNotMatch(read('public/mijiabar/zh-TW.html'), /mijiabar-swallow-icon/);
  assert.doesNotMatch(read('src/data/site.ts'), /mijiabar-swallow-icon/);
  assert.match(read('public/letterbee/index.html'), /\/media\/h\/letterbee-icon-28-/);
  assert.match(read('public/letterbee/index.html'), /\/media\/h\/letterbee-296-.*\/media\/h\/letterbee-560-/);
  assert.doesNotMatch(read('public/letterbee/index.html'), /src="\/media\/letterbee-icon\.png"|src="\/media\/letterbee\.png"/);
  assert.notEqual(
    readFileSync(new URL('../public/media/letterbee-icon.png', import.meta.url)).toString('hex'),
    readFileSync(new URL('../public/media/letterbee.png', import.meta.url)).toString('hex'),
  );
  assert.match(read('public/stow/favicon.svg'), /<svg/);
  for (const file of ['stow-squirrel.png', 'mijiabar-swallow.png', 'octoshot-yijiang.png']) {
    const bytes = readFileSync(new URL(`../public/media/${file}`, import.meta.url));
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
  }
  // Smaller WebP copies made by scripts/optimize-images.mjs from the originals above.
  for (const file of [
    'brand/mark-64.webp',
    'brand/mark-440.webp',
    'media/stow-squirrel-220.webp',
    'media/stow-squirrel-440.webp',
    'media/h/stow-squirrel-440-125af271.webp',
    'media/mijiabar-swallow-190.webp',
    'media/mijiabar-swallow-380.webp',
    'media/octoshot-yijiang-220.webp',
    'media/octoshot-yijiang-440.webp',
  ]) {
    const bytes = readFileSync(new URL(`../public/${file}`, import.meta.url));
    assert.equal(bytes.subarray(8, 12).toString(), 'WEBP', file);
  }
});

test('developing and on-hold intros keep Neil’s lines, one language a page, and do not invent a download', () => {
  const pages = {
    'public/letterbee/index.html': ['信会到的，慢慢等。', '开发中'],
    'public/zh/letterbee/index.html': ['信会到的，慢慢等。', '开发中'],
    'public/en/letterbee/index.html': ['It’ll arrive. Take the slow way.', 'In development'],
    'public/agentkey/index.html': ['钥匙在这。先过你这一关。', '尚未经过安全审计'],
    'public/agentkey/en/index.html': ['Keys stay here. You approve first.', 'has not been security-audited'],
    'public/splatty/index.html': ['转一圈，我记住它。', '早期'],
    'public/splatty/en/index.html': ['Spin it once—I’ll keep the shape.', 'Early work'],
    'public/clipboard/index.html': ['先存着，用的时候再拿。', '暂定名'],
    'public/clipboard/en/index.html': ['Stash it first. Grab it when you need it.', 'temporary name'],
    'public/pdf-reader/index.html': ['文件在这，我帮你翻。', '暂定名'],
    'public/pdf-reader/en/index.html': ['The file’s here. I’ll turn the page.', 'temporary name'],
    'public/jiyi-mianbao/index.html': ['我听完，写成卡片。', '搁置'],
    'public/jiyi-mianbao/en/index.html': ['I listened. Here are your cards.', 'On hold'],
  };
  for (const [path, lines] of Object.entries(pages)) {
    const html = read(path);
    for (const line of lines) assert.equal(html.includes(line), true, `${path} ${line}`);
    // The mascot and its line appear once, not in every block.
    assert.equal(html.split(lines[0]).length - 1, 1, path);
    assert.match(html, /class="beastry-mascot-card"/, path);
    assert.match(html, /不是应用图标|not an app icon/, path);
    assert.doesNotMatch(html, /\.dmg|releases\/download/i, path);
    assert.doesNotMatch(html, /<h1>[^<]*Clipboard/, path);

    const zh = html.includes('<html lang="zh-CN">');
    assert.equal(zh, !/\/en\//.test(path), path);
    // Only names and the language switch may be in the other language.
    const words = html
      .slice(html.indexOf('<main'), html.indexOf('</main>'))
      .replace(/<[^>]+>/g, ' ')
      .replaceAll('记忆面包', '')
      .replaceAll('纸短情长', '');
    if (zh) assert.doesNotMatch(words, /\b(the|and|you|your|is)\b/i, path);
    else assert.doesNotMatch(words, /\p{Script=Han}/u, path);
  }
  assert.doesNotMatch(read('public/jiyi-mianbao/index.html'), /开发中/);
  assert.match(read('public/stow/index.html'), /src="favicon\.svg"|\/stow\/favicon\.svg/);
  assert.doesNotMatch(read('public/octoshot/zh/index.html'), /先看清楚再解|家里的，点我就行/);
  const data = read('src/data/site.ts');
  assert.match(data, /href: '\/zh\/letterbee\/'/);
  assert.match(data, /hrefEn: '\/en\/letterbee\/'/);
  assert.doesNotMatch(data, /href: '\/letterbee\/'/);
  for (const href of ['/mimbird/', '/agentkey/', '/splatty/', '/clipboard/', '/pdf-reader/', '/jiyi-mianbao/']) {
    assert.match(data, new RegExp(`href: '${href.replaceAll('/', '\\/')}'`));
  }
  assert.match(data, /Stow-0\.1\.27\.dmg/);
  assert.match(data, /MijiaBar-0\.1\.16\.dmg/);
  assert.match(data, /Octoshot-v0\.3\.3-macOS\.dmg/);
});

test('Mimbird’s pages show its own mark, say what is untested, and offer no download', () => {
  const pages = {
    'public/mimbird/index.html': ['按住 Fn 键，开口说话，文字就出现在光标处。', '只用合成语音和模拟的 App 测试过', '图标和小嘲鸫是 Mimbird 自己的标志'],
    'public/mimbird/en/index.html': ['Hold Fn, talk, and the text appears where you were typing.', 'tested only with synthetic speech and simulated apps', 'The icon and the bird are Mimbird’s own'],
  };
  for (const [path, lines] of Object.entries(pages)) {
    const html = read(path);
    for (const line of lines) assert.equal(html.includes(line), true, `${path} ${line}`);
    assert.doesNotMatch(html, /\.dmg|releases\/download|\/download\/mimbird|不是应用图标|not an app icon/i, path);
    assert.match(html, /class="beastry-btn" href="https:\/\/github\.com\/Beastry\/mimbird"/, path);
    assert.match(html, /href="https:\/\/github\.com\/Beastry\/mimbird\/issues\/14"/, path);
    assert.match(html, /href="https:\/\/github\.com\/Beastry\/mimbird\/blob\/main\/LICENSE">GPL-3\.0</, path);
    const words = html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<[^>]+>/g, ' ');
    if (path.includes('/en/')) assert.doesNotMatch(words, /\p{Script=Han}/u, path);
    else assert.doesNotMatch(words, /\b(the|and|you|your|is)\b/i, path);
    // Each picture comes in light and dark. The files are the ones from its repository, named by their hash.
    assert.equal(html.match(/<source media="\(prefers-color-scheme: dark\)" srcset="\/media\/h\/mimbird-/g).length, 3, path);
    const files = [...new Set(html.match(/\/media\/h\/mimbird-[\w-]+\.(?:svg|webp|png)/g))];
    assert.equal(files.length, 9, path);
    for (const file of files) {
      const hash = createHash('sha256').update(readFileSync(new URL(`../public${file}`, import.meta.url))).digest('hex');
      assert.equal(file.includes(`-${hash.slice(0, 8)}.`), true, file);
    }
  }
});

test('Chinese UI shares one system sans and English keeps its own Latin faces', () => {
  const css = read('src/styles/global.css');
  assert.doesNotMatch(css, /@font-face|noto-sans-sc|noto-serif|Noto Serif|Songti/);
  const root = css.slice(css.indexOf(':root {'), css.indexOf("html[data-lang='en']"));
  assert.match(root, /--sans:[^;]*-apple-system[^;]*PingFang SC[^;]*Microsoft YaHei[^;]*sans-serif/);
  assert.match(root, /--serif:\s*var\(--sans\)/);
  assert.doesNotMatch(root, /Newsreader|Outfit/);
  const en = css.slice(css.indexOf("html[data-lang='en']"), css.indexOf(":root[data-theme='dark']"));
  assert.match(en, /--sans:[^;]*Outfit Variable/);
  assert.match(en, /--serif:[^;]*Newsreader Variable/);
  assert.match(en, /PingFang SC/);
  assert.match(css, /\.welcome h1 \{[^}]*font-family:\s*var\(--serif\)/);
  assert.match(css, /\.stage-copy h3[\s\S]*font-family:\s*var\(--sans\)/);
});

test('old routes stay available when the nav labels change', () => {
  for (const path of [
    'src/pages/[lang]/projects.astro',
    'src/pages/[lang]/help.astro',
    'src/pages/[lang]/community.astro',
    'src/pages/[lang]/about.astro',
    'src/pages/[lang]/agents.astro',
    'public/llms.txt',
  ]) {
    assert.equal(typeof read(path), 'string');
  }
  const projects = read('src/pages/[lang]/projects.astro');
  assert.match(projects, /ProjectRow/);
  assert.match(projects, /works-later/);
  assert.match(read('src/components/ProjectRow.astro'), /statusMeta/);
  assert.match(projects, /DownloadList/);
  assert.match(read('src/pages/[lang]/community.astro'), /loadCommunity|idea-board/);
  assert.doesNotMatch(read('src/components/Header.astro'), /localize\(lang, '\/agents'\)|href="\/agents"/);
  // Old unprefixed paths are negotiated (302), not permanently sent to Chinese.
  const redirects = read('public/_redirects');
  for (const page of ['projects', 'help', 'community', 'about', 'agents']) {
    assert.doesNotMatch(redirects, new RegExp(`^/${page}\\s+/zh/${page}\\s+301$`, 'm'));
  }
  assert.match(redirects, /^\/zh\/\s+\/zh\s+301$/m);
  assert.match(redirects, /^\/en\/\s+\/en\s+301$/m);
});

test('Home stays quiet: one ground, one coral button, one name, six text sizes', () => {
  const css = read('src/styles/global.css');
  const home = css.slice(css.indexOf('   Home. One cream ground'), css.indexOf('/* Participate page only.'));
  assert.ok(home.length > 1000);
  // Coral fills only the button in the opening. The download buttons are charcoal.
  assert.equal(home.match(/background: #c2412d/g).length, 1);
  assert.match(home, /\.stage-download \{[^}]*background: var\(--ink\)/);
  assert.doesNotMatch(home, /gradient\(/);
  assert.doesNotMatch(read('src/components/ProductStage.astro'), /--slide-bg/);
  // Every size in Home's own rules is a named step or the body size.
  for (const [, size] of home.matchAll(/font-size: ([^;]+);/g)) {
    assert.match(size, /^(var\(--type-(display|title|name|lede|small)\)|1\.0625rem)$/, size);
  }
  // A wide opening shows the full logo, so the header drops the name there; a narrow one does the reverse.
  assert.match(home, /@media \(min-width: 801px\) \{\s*\.site-header\.is-home \.wordmark > span/);
  assert.match(home, /@media \(max-width: 800px\) \{[\s\S]*?\.lockup\.welcome-mark \{\s*display: none;/);
});

test('every page shares Home’s ground, type steps, and quiet surfaces', () => {
  const css = read('src/styles/global.css');
  assert.match(css, /\nbody \{[^}]*background: var\(--bg\);/);
  // Works, Help, About, For agents, and Take part use the named steps or the body size, and nothing else.
  const pages = css.slice(css.indexOf('   Pages. The same rules as Home'), css.indexOf('.site-footer {'));
  const works = css.slice(css.indexOf('.logo-mark {\n  width: 3.5rem'), css.indexOf('.visually-hidden {'));
  const participate = css.slice(css.indexOf('/* Participate page only.'), css.indexOf('Dark mode for the full logo'));
  for (const part of [pages, works, participate]) {
    assert.ok(part.length > 1000);
    for (const [, size] of part.matchAll(/font-size: ([^;]+);/g)) {
      assert.match(size, /^(var\(--type-(page|title|name|lede|small)\)|1\.0625rem)$/, size);
    }
    assert.doesNotMatch(part, /gradient\(|--mint|--honey|--sky|--peach/);
  }
  // Works offers three downloads, so none of them takes the coral button.
  assert.match(read('src/components/ProjectRow.astro'), /class="button ink"/);
  assert.doesNotMatch(read('src/components/ProjectRow.astro'), /button primary/);
});

test('app descriptions are whole sentences a newcomer can read, in both languages', () => {
  const data = read('src/data/site.ts');
  const lines = [...data.matchAll(/summary(?:Zh|En):\s*'([^']+)'/g)].map((match) => match[1]);
  assert.equal(lines.length, 20);
  for (const line of lines) {
    assert.match(line, /[.。]$/, line);
    assert.doesNotMatch(line, /→|3DGS/, line);
  }
  // A temporary name says so in the page's language.
  assert.equal(data.match(/aka: '暂定名',\n    akaEn: 'temporary name',/g).length, 2);
});

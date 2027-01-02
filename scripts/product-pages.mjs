/**
 * Writes what every product page under public/ shares, so the pages cannot drift apart:
 *   - the works rail, the top bar, and the footer, between the "frame" comments of an imported page
 *   - the addresses of the shared styles and scripts, with ?v=<hash of the file>
 *   - the whole page for works that have no site of their own
 *
 * Facts come from src/data/site.ts, the rest from src/data/product-pages.ts.
 *
 * Run: node scripts/product-pages.mjs          write the pages
 *      node scripts/product-pages.mjs --check  only say which pages are out of date (npm test does this)
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brand } from '../src/data/brand-urls.ts';
import { importedPages, introPages } from '../src/data/product-pages.ts';
import { linkHref, productAka, productHref, products, site } from '../src/data/site.ts';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const sized = JSON.parse(readFileSync(new URL('../src/data/sized-images.json', import.meta.url), 'utf8')).made;
const read = (path) => readFileSync(`${root}${path}`, 'utf8');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** /brand/* is cached for a week, so a changed file has to have a changed address. */
const versioned = (url) => `${url}?v=${createHash('sha256').update(read(url.slice(1))).digest('hex').slice(0, 8)}`;

const words = {
  en: { rail: 'Beastry works', home: 'Home', works: 'Works', skip: 'Skip to content', menu: 'Menu', page: 'On this page', language: 'Language', part: 'Part of Beastry', footer: 'Footer' },
  'zh-CN': { rail: 'Beastry 的作品', home: '回首页', works: '作品', skip: '跳到正文', menu: '菜单', page: '本页导航', language: '语言', part: 'Beastry 的作品', footer: '页脚' },
  'zh-TW': { rail: 'Beastry 的作品', home: '回首頁', works: '作品', skip: '跳到正文', menu: '選單', page: '本頁導覽', language: '語言', part: 'Beastry 的作品', footer: '頁尾' },
};
const siteLang = (lang) => (lang === 'en' ? 'en' : 'zh');

const railIcons = {
  stow: { src: '/stow/favicon.svg' },
  mijiabar: { id: 'mijiabar-icon' },
  octoshot: { src: '/octoshot/brand/logo.svg' },
  ...Object.fromEntries(introPages.map((page) => [page.slug, page.icon.startsWith('/') ? { src: page.icon } : { id: page.icon, tool: true }])),
};

function icon(slug, { lazy = false } = {}) {
  const { src, id, tool } = railIcons[slug];
  const file = src
    ? `src="${src}"`
    : `src="${sized[id][28].url}" srcset="${sized[id][28].url} 1x, ${sized[id][56].url} 2x"`;
  return `<img ${tool ? 'class="beastry-tool-icon" ' : ''}${file} alt="" width="28" height="28"${lazy ? ' loading="lazy"' : ''}>`;
}

const link = ({ href, label, attrs }, extra = '') =>
  `<a${extra}${attrs ? ` ${attrs}` : ''} href="${href}">${escape(label)}</a>`;

function rail({ slug, lang, path, inner }) {
  const text = words[lang];
  const items = products.map((product) => {
    const current = product.slug === slug;
    let href = productHref(product, siteLang(lang));
    if (current) href = path;
    else if (lang === 'zh-TW' && product.slug === 'mijiabar') href = '/mijiabar/zh-TW';
    const mark = current ? ` aria-current="${inner ? 'true' : 'page'}"` : '';
    return `    <a href="${href}"${mark}>${icon(product.slug)}${product.name}</a>`;
  });
  return `<aside class="beastry-rail" aria-label="${text.rail}">
  <a class="beastry-home" href="/${siteLang(lang)}">
    <img src="${brand.mark40}" srcset="${brand.mark40} 1x, ${brand.mark80} 2x" alt="" width="40" height="40">
    <span>Beastry<small>${text.home}</small></span>
  </a>
  <p class="beastry-rail-label">${text.works}</p>
  <nav aria-label="${text.works}">
${items.join('\n')}
  </nav>
</aside>`;
}

function bar({ slug, lang, path, links, langs, download }) {
  const text = words[lang];
  const { name } = products.find((product) => product.slug === slug);
  const parts = [`    <a class="beastry-bar-name" href="${path}">${icon(slug)}${name}</a>`];
  if (links.length) {
    parts.push(`    <nav class="beastry-bar-links" aria-label="${text.page}">${links.map((item) => link(item)).join('')}</nav>`);
  }
  parts.push(`    <nav class="beastry-bar-langs" aria-label="${text.language}">${langs.map((item) => link(item)).join('')}</nav>`);
  if (download) parts.push(`    ${link(download, ' class="beastry-bar-get"')}`);
  if (links.length) {
    parts.push(`    <details class="beastry-bar-menu"><summary>${text.menu}</summary><div>${[...links, ...langs].map((item) => link(item)).join('')}</div></details>`);
  }
  return `<header class="beastry-bar${links.length ? '' : ' beastry-bar-plain'}" id="nav">
  <div class="beastry-bar-in">
${parts.join('\n')}
  </div>
</header>`;
}

function foot({ lang, note, footLinks }) {
  const text = words[lang];
  return `<footer class="beastry-foot">
  <div class="beastry-foot-in">
    <div>
      <a class="beastry-foot-home" href="/${siteLang(lang)}"><img src="${brand.mark40}" srcset="${brand.mark40} 1x, ${brand.mark80} 2x" alt="" width="28" height="28" loading="lazy">${text.part}</a>
${note.map((line) => `      <p>${escape(line)}</p>`).join('\n')}
    </div>
    <nav aria-label="${text.footer}">${footLinks.map((item) => link(item)).join('')}</nav>
  </div>
</footer>`;
}

/** The theme script has to come after the styles it switches. */
function head({ css }) {
  return [
    `<link rel="stylesheet" href="${versioned('/brand/product-frame.css')}">`,
    ...(css ? [`<link rel="stylesheet" href="${versioned(css)}">`] : []),
    `<script src="${versioned('/brand/product-theme.js')}"></script>`,
    `<script src="${versioned('/brand/product-frame.js')}" defer></script>`,
  ].join('\n');
}

const top = (page) => `<a class="beastry-skip" href="#main">${words[page.lang].skip}</a>\n${rail(page)}\n${bar(page)}`;

function fill(html, name, content, file) {
  const pattern = new RegExp(`<!-- frame:${name} -->[\\s\\S]*?<!-- /frame:${name} -->`);
  if (!pattern.test(html)) throw new Error(`${file} has no frame:${name} comments`);
  return html.replace(pattern, () => `<!-- frame:${name} -->\n${content}\n<!-- /frame:${name} -->`);
}

function imported(page) {
  let html = read(page.file);
  html = fill(html, 'head', head(page), page.file);
  html = fill(html, 'top', top(page), page.file);
  return fill(html, 'foot', foot(page), page.file);
}

function shots(page, key) {
  const items = page.shots.map(({ name, text, alt, [key]: shot }) => `        <li>
          <picture><source media="(prefers-color-scheme: dark)" srcset="${shot.dark}"><img src="${shot.light}" width="${shot.width}" height="${shot.height}" alt="${escape(alt[key])}"></picture>
          <p><strong>${escape(name[key])}</strong> ${escape(text[key])}</p>
        </li>`);
  return `
    <div class="wrap">
      <ul class="beastry-shots">
${items.join('\n')}
      </ul>
    </div>`;
}

function intro(page, lang, path) {
  const zh = lang === 'zh-CN';
  const key = zh ? 'zh' : 'en';
  const product = products.find((item) => item.slug === page.slug);
  const aka = productAka(product, key);
  const summary = zh ? product.summaryZh : product.summaryEn;
  const detail = zh ? product.detailZh : product.detailEn;
  const title = `${product.name}${zh ? '：' : ': '}${summary.replace(/[。.]$/, '')}`;
  const own = page.drawing.startsWith('/');
  const drawing = own ? `src="${page.drawing}"` : `src="${sized[page.drawing][296].url}" srcset="${sized[page.drawing][296].url} 1x, ${sized[page.drawing][560].url} 2x"`;
  const address = `${site.url}/${zh ? page.zh[0] : page.en}`;
  const frame = {
    slug: page.slug,
    lang,
    path: `/${path}`,
    links: [],
    langs: [
      zh
        ? { href: `/${page.en}`, label: 'English', attrs: 'lang="en" hreflang="en"' }
        : { href: `/${page.zh[0]}`, label: '中文', attrs: 'lang="zh-Hans" hreflang="zh-Hans"' },
    ],
    note: [
      page.note?.[key] ??
        (zh
          ? '页面上的插画和小标志是为本站画的，不是应用图标。'
          : 'The drawing and the small mark were made for this site. They are not an app icon.'),
    ],
    footLinks: [
      { href: `/${key}/projects`, label: zh ? '全部作品' : 'All works' },
      { href: product.bugUrl, label: zh ? '反馈问题' : 'Report a problem' },
      { href: product.suggestUrl, label: zh ? '提建议' : 'Suggest something' },
    ],
  };
  const list = (facts) => facts.map(({ label, value, href }) => {
    const text = escape(value[key]);
    // A long answer takes the whole width; short ones sit in pairs.
    const wide = value.en.length > 40 ? ' class="beastry-wide"' : '';
    return `          <div${wide}><dt>${escape(label[key])}</dt><dd>${href ? `<a href="${href}">${text}</a>` : text}</dd></div>`;
  }).join('\n');
  const details = (title, facts) => `      <div class="beastry-details">
        <h2>${escape(title)}</h2>
        <dl>
${list(facts)}
        </dl>
      </div>`;
  const mascot = page.mascot && `      <div class="beastry-mascot-card">
        <div>
          <h2>${escape(page.mascot.name[key])}</h2>
          <p class="beastry-mascot-line">${escape(page.mascot.line[key])}</p>
          <p class="beastry-mascot-note">${escape(page.mascot.about[key])}</p>
        </div>
      </div>`;
  const more = (product.extraLinks ?? []).map((item) => {
    const href = linkHref(item, key);
    return `\n          <a class="beastry-link" href="${href}">${escape(zh ? item.zh : item.en)}</a>`;
  });
  return `<!DOCTYPE html>
<!-- Written by scripts/product-pages.mjs. Edit src/data/site.ts or src/data/product-pages.ts, then run it again. -->
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(zh ? `${summary}${detail}` : `${summary} ${detail}`)}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#fff6ee" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#2a2421" media="(prefers-color-scheme: dark)">
<link rel="canonical" href="${address}">
<link rel="alternate" hreflang="zh-Hans" href="${site.url}/${page.zh[0]}">
<link rel="alternate" hreflang="en" href="${site.url}/${page.en}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Beastry">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(detail)}">
<meta property="og:url" content="${address}">
<meta property="og:locale" content="${zh ? 'zh_CN' : 'en_US'}">
<meta property="og:image" content="${site.url}${brand.share}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${page.favicon ?? sized[page.icon][32].url}">
${head({})}
</head>
<body class="beastry-with-rail beastry-dev" style="--beastry-bar:${page.bar}">
${top(frame)}
<main id="main">
  <section class="beastry-hero">
    <div class="wrap beastry-intro">
      <div>
        <p class="beastry-status">${aka ? `${escape(product.name)} · ${escape(aka)}<br>` : ''}${escape(page.status[key])}</p>
        <h1>${escape(summary)}</h1>
        <p class="beastry-lede">${escape(detail)}</p>
        <div class="beastry-get">
          <a class="beastry-btn" href="${product.github}">${zh ? '在 GitHub 上查看' : 'View on GitHub'}</a>${more.join('')}
        </div>
      </div>
      <img${page.tile ? ' class="beastry-tile"' : ''} ${drawing} width="296" height="296" alt="${escape(page.alt[key])}">
    </div>${page.shots ? shots(page, key) : ''}
  </section>
  <section class="beastry-about">
    <div class="wrap beastry-about-grid">
${mascot ?? details(page.more.title[key], page.more.facts)}
${details(zh ? '现在的情况' : 'Where it stands', page.facts)}
    </div>
  </section>
</main>
${foot(frame)}
</body>
</html>
`;
}

export function productPages() {
  const pages = new Map();
  for (const page of importedPages) pages.set(page.file, imported(page));
  for (const page of introPages) {
    for (const path of page.zh) pages.set(`${path}index.html`, intro(page, 'zh-CN', path));
    pages.set(`${page.en}index.html`, intro(page, 'en', page.en));
  }
  return pages;
}

export function stalePages() {
  return [...productPages()].filter(([file, html]) => !existsSync(`${root}${file}`) || read(file) !== html).map(([file]) => file);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const stale = stalePages();
  if (check) {
    if (stale.length) {
      console.error(`Out of date, run node scripts/product-pages.mjs:\n${stale.join('\n')}`);
      process.exit(1);
    }
  } else {
    const pages = productPages();
    for (const file of stale) {
      mkdirSync(dirname(`${root}${file}`), { recursive: true });
      writeFileSync(`${root}${file}`, pages.get(file));
      console.log('wrote', file);
    }
  }
}

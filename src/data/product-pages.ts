/**
 * What the shared frame of the product pages under public/ needs to know.
 * scripts/product-pages.mjs reads this file and src/data/site.ts, and writes the works rail, the top
 * bar, and the footer into every product page. It writes the whole page for works without a site.
 */
export type PageLang = 'en' | 'zh-CN' | 'zh-TW';

export interface PageLink {
  href: string;
  label: string;
  /** Extra attributes, written as they are. */
  attrs?: string;
}

export interface PageFrame {
  /** File under public/. */
  file: string;
  slug: string;
  lang: PageLang;
  /** The address the rail marks as the current page. */
  path: string;
  /** True when the page sits below the product page, such as a guide. */
  inner?: boolean;
  links: PageLink[];
  langs: PageLink[];
  download?: PageLink;
  /** Styles that fit an imported page to the shared look. */
  css?: string;
  note: string[];
  footLinks: PageLink[];
}

const stowRepo = 'https://github.com/Beastry/stow';
const mijiaRepo = 'https://github.com/Beastry/MijiaBar';
const octoRepo = 'https://github.com/Beastry/Octoshot';

const stow: PageFrame = {
  file: 'stow/index.html',
  slug: 'stow',
  lang: 'en',
  path: '/stow/',
  css: '/stow/beastry.css',
  links: [
    { href: '#features', label: 'Features' },
    { href: '#formats', label: 'Formats' },
    { href: '#faq', label: 'FAQ' },
    { href: stowRepo, label: 'GitHub' },
  ],
  // Stow has no Chinese page yet, so this opens its entry in the Chinese list of works.
  langs: [{ href: '/zh/projects#stow', label: '中文', attrs: 'lang="zh-Hans" hreflang="zh-Hans"' }],
  download: { href: '/download/stow', label: 'Download', attrs: 'data-stow-download' },
  note: ['Stow is free software under the GPL-3.0. Built on the 7-Zip engine (LGPL).'],
  footLinks: [
    { href: `${stowRepo}/releases`, label: 'Releases' },
    { href: `${stowRepo}/blob/main/ROADMAP.md`, label: 'Roadmap' },
    { href: `${stowRepo}/blob/main/ARCHITECTURE.md`, label: 'Architecture' },
    { href: `${stowRepo}/blob/main/DEVELOPING.md`, label: 'Build from source' },
    { href: `${stowRepo}/blob/main/LICENSE`, label: 'License' },
  ],
};

const mijiaLangs: Record<PageLang, PageLink> = {
  en: { href: '/mijiabar/', label: 'English', attrs: 'lang="en" hreflang="en" data-lang="en"' },
  'zh-CN': { href: '/mijiabar/zh-CN', label: '简体中文', attrs: 'lang="zh-CN" hreflang="zh-Hans" data-lang="zh-CN"' },
  'zh-TW': { href: '/mijiabar/zh-TW', label: '繁體中文', attrs: 'lang="zh-TW" hreflang="zh-Hant" data-lang="zh-TW"' },
};

const mijiaCopy: Record<PageLang, { file: string; nav: string[]; download: string; note: string[]; foot: string[]; setup: string }> = {
  en: {
    file: 'mijiabar/index.html',
    nav: ['Devices', 'Camera', 'Agents', 'FAQ'],
    download: 'Download',
    note: [
      'MijiaBar is an independent open-source project and is not affiliated with or endorsed by Xiaomi. Xiaomi and Mi Home are trademarks of their respective owners.',
      'Copyright © 2026 neardws and contributors.',
    ],
    foot: ['Releases', 'Agent setup guide', 'Report an issue', 'License'],
    setup: 'AGENT_SETUP.md',
  },
  'zh-CN': {
    file: 'mijiabar/zh-CN.html',
    nav: ['设备', '摄像机', 'Agent', '常见问题'],
    download: '下载',
    note: [
      'MijiaBar 是独立的开源项目，与小米公司无关，也未获其认可。小米和米家是其各自所有者的商标。',
      'Copyright © 2026 neardws 及贡献者。',
    ],
    foot: ['所有版本', 'Agent 安装指南', '反馈问题', '许可证'],
    setup: 'AGENT_SETUP.zh-CN.md',
  },
  'zh-TW': {
    file: 'mijiabar/zh-TW.html',
    nav: ['裝置', '攝影機', 'Agent', '常見問題'],
    download: '下載',
    note: [
      'MijiaBar 是獨立的開源專案，與小米公司無關，也未獲其認可。小米和米家是其各自所有者的商標。',
      'Copyright © 2026 neardws 及貢獻者。',
    ],
    foot: ['所有版本', 'Agent 安裝指南', '回報問題', '授權'],
    setup: 'AGENT_SETUP.zh-TW.md',
  },
};

const mijiabar: PageFrame[] = (['en', 'zh-CN', 'zh-TW'] as const).map((lang) => {
  const copy = mijiaCopy[lang];
  return {
    file: copy.file,
    slug: 'mijiabar',
    lang,
    path: mijiaLangs[lang].href,
    css: '/mijiabar/beastry.css',
    links: [
      ...['#devices', '#camera', '#agents', '#faq'].map((href, index) => ({ href, label: copy.nav[index] })),
      { href: mijiaRepo, label: 'GitHub' },
    ],
    langs: (['en', 'zh-CN', 'zh-TW'] as const).filter((other) => other !== lang).map((other) => mijiaLangs[other]),
    download: { href: '/download/mijiabar', label: copy.download, attrs: 'data-dl' },
    note: copy.note,
    footLinks: [
      { href: `${mijiaRepo}/releases`, label: copy.foot[0] },
      { href: `${mijiaRepo}/blob/main/docs/${copy.setup}`, label: copy.foot[1] },
      { href: `${mijiaRepo}/issues`, label: copy.foot[2] },
      { href: `${mijiaRepo}/blob/main/LICENSE`, label: copy.foot[3] },
    ],
  };
});

const guides = ['', 'getting-started/', 'capture/', 'recording/', 'ai/', 'agent/', 'shortcuts/'];
const octoDownload =
  'data-download-btn data-fallback="/download/octoshot" data-api="https://api.github.com/repos/Beastry/Octoshot/releases/latest"';

function octoshotPage(site: 'en' | 'zh', guide?: string): PageFrame {
  const zh = site === 'zh';
  const home = `/octoshot/${site}/`;
  const inner = guide !== undefined;
  const below = inner ? `docs/${guide}` : '';
  const at = inner ? home : '';
  return {
    file: `octoshot/${site}/${below}index.html`,
    slug: 'octoshot',
    lang: zh ? 'zh-CN' : 'en',
    path: home,
    inner,
    css: '/octoshot/beastry.css',
    links: [
      { href: `${at}#features`, label: zh ? '功能' : 'Features' },
      { href: `${at}#agent`, label: zh ? 'Agent' : 'Agents' },
      { href: `${at}#faq`, label: zh ? '常见问题' : 'FAQ' },
      { href: `${home}docs/`, label: zh ? '使用指南' : 'Guide', attrs: inner ? 'aria-current="true"' : undefined },
      { href: octoRepo, label: 'GitHub' },
    ],
    langs: [
      zh
        ? { href: `/octoshot/en/${below}`, label: 'English', attrs: 'lang="en" hreflang="en"' }
        : { href: `/octoshot/zh/${below}`, label: '中文', attrs: 'lang="zh-CN" hreflang="zh-CN"' },
    ],
    download: { href: '/download/octoshot', label: zh ? '下载' : 'Download', attrs: octoDownload },
    note: [
      zh
        ? '与 Apple Inc. 无关联。macOS 为 Apple Inc. 商标。'
        : 'Not affiliated with Apple Inc. macOS is a trademark of Apple Inc.',
    ],
    footLinks: [
      { href: `${octoRepo}/releases`, label: zh ? '所有版本' : 'Releases' },
      { href: `${octoRepo}/issues`, label: zh ? '反馈问题' : 'Report an issue' },
      { href: `${octoRepo}/blob/main/LICENSE`, label: zh ? '许可证' : 'License' },
    ],
  };
}

/** Pages imported from the products’ own sites. Only their frame is written by the script. */
export const importedPages: PageFrame[] = [
  stow,
  ...mijiabar,
  ...(['en', 'zh'] as const).flatMap((site) => [
    octoshotPage(site),
    ...guides.map((guide) => octoshotPage(site, guide)),
  ]),
];

interface Words {
  zh: string;
  en: string;
}

interface Fact {
  label: Words;
  value: Words;
  href?: string;
}

interface Shot {
  light: string;
  dark: string;
  width: number;
  height: number;
}

export interface IntroPage {
  slug: string;
  /** The work’s colour in the rail. */
  bar: string;
  /** Keys in src/data/sized-images.json, or the addresses of the product's own files. */
  icon: string;
  drawing: string;
  /** The tab icon, when `icon` is an address. */
  favicon?: string;
  /** Sets the drawing on a tile in the work's colour, for one that would disappear on a dark page. */
  tile?: boolean;
  status: Words;
  alt: Words;
  /** The mascot, its own line, and a word about it. A work with more to say about itself uses `more` in their place. */
  mascot?: { name: Words; line: Words; about: Words };
  more?: { title: Words; facts: Fact[] };
  /** Said in the footer in place of “drawn for this site”. */
  note?: Words;
  /** Pictures of the app under the first screen. Files are at double size; width and height are as shown. */
  shots?: Array<{ name: Words; text: Words; alt: Words; zh: Shot; en: Shot }>;
  facts: Fact[];
  /** Pages in each language. The first Chinese path is the one search engines should keep. */
  zh: string[];
  en: string;
}

const statusLabel: Words = { zh: '状态', en: 'Status' };
const platformLabel: Words = { zh: '平台', en: 'Runs on' };
const licenseLabel: Words = { zh: '许可证', en: 'License' };
const noInstaller: Words = { zh: '开发中，还没有安装包', en: 'In development. No installer yet.' };
const noLicense: Words = { zh: '仓库里还没有许可证文件', en: 'No license file in the repository yet' };

/** Works with no site and no download of their own. The script writes these pages whole. */
export const introPages: IntroPage[] = [
  {
    slug: 'mimbird',
    bar: '#F3DC5B',
    icon: '/media/h/mimbird-icon-717b8833.svg',
    favicon: '/media/h/mimbird-icon-32-690fb5f8.png',
    drawing: '/media/h/mimbird-bird-fa524ec1.svg',
    tile: true,
    status: noInstaller,
    alt: { zh: 'Mimbird 的小嘲鸫，竖着的尾巴是一个文字光标', en: 'Mimbird’s mockingbird. Its upright tail is a text cursor' },
    note: {
      zh: '图标和小嘲鸫是 Mimbird 自己的标志，尾巴就是文字光标。图里的文字是示例。',
      en: 'The icon and the bird are Mimbird’s own: a Northern Mockingbird with a text cursor for a tail. The words in the pictures are examples.',
    },
    shots: [
      {
        name: { zh: '说话时', en: 'While you talk' },
        text: { zh: '录音条显示听到的文字，下面写着在哪里识别。', en: 'The recorder shows your words and, below them, where they are recognized.' },
        alt: {
          zh: '录音条。前半句“Let’s move the design review”清晰，后面的“to Thursday,”较淡，再往后是三道短短的笔画。下方写着“在这台 Mac 上处理”。',
          en: 'The recorder. “Let’s move the design review” is at full strength, “to Thursday,” is lighter, and three short strokes follow. Below are the words “On this Mac”.',
        },
        zh: { light: '/media/h/mimbird-zh-words-light-57df4c2d.webp', dark: '/media/h/mimbird-zh-words-dark-531443b9.webp', width: 452, height: 59 },
        en: { light: '/media/h/mimbird-en-words-light-f939cd62.webp', dark: '/media/h/mimbird-en-words-dark-824c419e.webp', width: 452, height: 59 },
      },
      {
        name: { zh: '已插入', en: 'Inserted' },
        text: { zh: '只有重新读到了这段文字，才会这样显示。', en: 'It says so only after reading your text back.' },
        alt: { zh: '录音条显示：已插入到“Notes”。', en: 'The recorder says: Inserted in Notes.' },
        zh: { light: '/media/h/mimbird-zh-inserted-light-5031dfed.webp', dark: '/media/h/mimbird-zh-inserted-dark-bbe3e5eb.webp', width: 171, height: 48 },
        en: { light: '/media/h/mimbird-en-inserted-light-fa841f9c.webp', dark: '/media/h/mimbird-en-inserted-dark-5279f40c.webp', width: 175, height: 48 },
      },
      {
        name: { zh: '已发送', en: 'Sent' },
        text: { zh: '这个 App 不让它核对，所以文字也留在剪贴板里。', en: 'This app doesn’t let it check, so your text is on the clipboard too.' },
        alt: {
          zh: '录音条显示：已发送到“Terminal”。没有出现？按下 Command-V。',
          en: 'The recorder says: Sent to Terminal. Not there? Press Command-V.',
        },
        zh: { light: '/media/h/mimbird-zh-sent-light-083daaa7.webp', dark: '/media/h/mimbird-zh-sent-dark-d59eb8c3.webp', width: 200, height: 56 },
        en: { light: '/media/h/mimbird-en-sent-light-38a4ee86.webp', dark: '/media/h/mimbird-en-sent-dark-74e85cb5.webp', width: 208, height: 56 },
      },
    ],
    more: {
      title: { zh: '你的声音和文字', en: 'Your voice and texts' },
      facts: [
        {
          label: { zh: '留在哪里', en: 'Where they stay' },
          value: {
            zh: '声音留在这台 Mac 上，除非你用自己的密钥设置了云端服务（Qwen 或 Soniox）并表示同意。录音和文字都加密保存在你的 Mac 上。',
            en: 'Your voice stays on your Mac unless you set up a cloud service (Qwen or Soniox) with your own key and agree to it. Recordings and texts are stored encrypted on your Mac.',
          },
        },
        {
          label: { zh: '改动多少', en: 'How much it changes' },
          value: {
            zh: '「原话」不改动你说的话。「智能」会整理文字，需要 Qwen。「改写」按你的指令改写，需要 Apple 智能。',
            en: 'Raw leaves your words alone. Smart tidies up and needs Qwen. Transform rewrites by your instruction and needs Apple Intelligence.',
          },
        },
      ],
    },
    facts: [
      { label: platformLabel, value: { zh: 'macOS 26 或更高', en: 'macOS 26 or later' } },
      {
        label: licenseLabel,
        value: { zh: 'GPL-3.0', en: 'GPL-3.0' },
        href: 'https://github.com/Beastry/mimbird/blob/main/LICENSE',
      },
      { label: { zh: '界面语言', en: 'App languages' }, value: { zh: '简体中文和英文', en: 'English and Simplified Chinese' } },
      {
        label: { zh: '测试', en: 'Testing' },
        value: {
          zh: '到目前为止，只用合成语音和模拟的 App 测试过。接下来才是真实的声音、麦克风和 App。',
          en: 'So far, tested only with synthetic speech and simulated apps. Tests with real voices, microphones, and apps come next.',
        },
      },
    ],
    zh: ['mimbird/'],
    en: 'mimbird/en/',
  },
  {
    slug: 'agentkey',
    bar: '#C4A574',
    icon: 'agentkey-icon',
    drawing: 'agentkey-owl',
    status: noInstaller,
    alt: { zh: 'AgentKey 的猫头鹰，举着一把钥匙', en: 'AgentKey’s owl, holding up a key' },
    mascot: {
      name: { zh: 'AgentKey 的猫头鹰', en: 'AgentKey’s owl' },
      line: { zh: '「钥匙在这。先过你这一关。」', en: '“Keys stay here. You approve first.”' },
      about: {
        zh: '谨慎、克制，批准这一关从不放过。',
        en: 'Calm and discreet, and strict about approval.',
      },
    },
    facts: [
      { label: platformLabel, value: { zh: 'Apple 设备', en: 'Apple devices' } },
      {
        label: { zh: '安全审计', en: 'Security audit' },
        value: { zh: '还没有。README 写明尚未经过安全审计', en: 'Not yet. The README says it has not been security-audited' },
        href: 'https://github.com/Beastry/AgentKey/blob/main/SECURITY.md',
      },
    ],
    zh: ['agentkey/'],
    en: 'agentkey/en/',
  },
  {
    slug: 'splatty',
    bar: '#3D9A5B',
    icon: 'splatty-icon',
    drawing: 'splatty-chameleon',
    status: noInstaller,
    alt: { zh: 'Splatty 的变色龙，卷着尾巴，抓着一块积木', en: 'Splatty’s chameleon, tail curled, holding a toy brick' },
    mascot: {
      name: { zh: 'Splatty 的变色龙', en: 'Splatty’s chameleon' },
      line: { zh: '「转一圈，我记住它。」', en: '“Spin it once—I’ll keep the shape.”' },
      about: {
        zh: '好奇的收藏者，喜欢把一件东西变成可以绕着看的形状。',
        en: 'A curious collector, pleased to turn an object into something you can walk around.',
      },
    },
    facts: [
      { label: platformLabel, value: { zh: 'iPhone 和 Mac', en: 'iPhone and Mac' } },
      {
        label: { zh: '进度', en: 'Progress' },
        value: { zh: '早期，接口还可能会变', en: 'Early work. Interfaces may still change' },
        href: 'https://github.com/Beastry/Splatty/blob/main/README.md',
      },
    ],
    zh: ['splatty/'],
    en: 'splatty/en/',
  },
  {
    slug: 'letterbee',
    bar: '#E0A020',
    icon: 'letterbee-icon',
    drawing: 'letterbee',
    status: { zh: '开发中，还没有发布版本', en: 'In development. No release yet.' },
    alt: { zh: 'LetterBee 的蜜蜂，抱着一封信', en: 'LetterBee’s bee, hugging a letter' },
    mascot: {
      name: { zh: 'LetterBee 的蜜蜂', en: 'LetterBee’s bee' },
      line: { zh: '「信会到的，慢慢等。」', en: '“It’ll arrive. Take the slow way.”' },
      about: {
        zh: '耐心、温和、不赶时间。它觉得等待也是信的一部分。',
        en: 'Patient, gentle, and never in a hurry. To the bee, the wait is part of the letter.',
      },
    },
    facts: [
      { label: platformLabel, value: { zh: '网页', en: 'The web' } },
      {
        label: { zh: '下一步', en: 'Next' },
        value: { zh: '先做一个能内测的网页版', en: 'A web app for internal testing first' },
        href: 'https://github.com/Beastry/LetterBee/blob/main/docs/development-plan.md',
      },
    ],
    // /letterbee/ is the app itself on the live domain. The copy there answers only elsewhere.
    zh: ['zh/letterbee/', 'letterbee/'],
    en: 'en/letterbee/',
  },
  {
    slug: 'clipboard',
    bar: '#E3944F',
    icon: 'clipboard-icon',
    drawing: 'clipboard-kangaroo',
    status: noInstaller,
    alt: { zh: 'clipboard 的袋鼠，育儿袋里有一张纸片', en: 'The clipboard kangaroo, with a slip of paper in its pouch' },
    mascot: {
      name: { zh: 'clipboard 的袋鼠', en: 'clipboard’s kangaroo' },
      line: { zh: '「先存着，用的时候再拿。」', en: '“Stash it first. Grab it when you need it.”' },
      about: {
        zh: '爱收纳，总是急着把刚复制的东西先放进育儿袋。',
        en: 'A tidy collector, a bit eager to tuck what you just copied into its pouch.',
      },
    },
    facts: [
      { label: platformLabel, value: { zh: '计划用于 macOS', en: 'Planned for macOS' } },
      { label: licenseLabel, value: noLicense },
    ],
    zh: ['clipboard/'],
    en: 'clipboard/en/',
  },
  {
    slug: 'pdf-reader',
    bar: '#5C8F4E',
    icon: 'pdf-reader-icon',
    drawing: 'pdf-reader-bookworm',
    status: noInstaller,
    alt: { zh: 'pdf-reader 的书虫，一条正在翻页的绿色毛虫', en: 'The pdf-reader bookworm, a green caterpillar turning a page' },
    mascot: {
      name: { zh: 'pdf-reader 的书虫', en: 'pdf-reader’s bookworm' },
      line: { zh: '「文件在这，我帮你翻。」', en: '“The file’s here. I’ll turn the page.”' },
      about: {
        zh: '安静、较真。找得到那一页，也翻得准。',
        en: 'Quiet and precise. Good at finding a page and turning to it.',
      },
    },
    facts: [
      { label: platformLabel, value: { zh: '还没有写明', en: 'Not stated yet' } },
      { label: licenseLabel, value: noLicense },
    ],
    zh: ['pdf-reader/'],
    en: 'pdf-reader/en/',
  },
  {
    slug: 'jiyi-mianbao',
    bar: '#1F8A6A',
    icon: 'jiyi-icon',
    drawing: 'jiyi-elephant',
    status: { zh: '搁置，没有安装包', en: 'On hold. No installer.' },
    alt: { zh: '记忆面包的大象，用鼻子举着一张卡片', en: 'The 记忆面包 elephant, holding up a card with its trunk' },
    mascot: {
      name: { zh: '记忆面包的大象', en: '记忆面包’s elephant' },
      line: { zh: '「我听完，写成卡片。」', en: '“I listened. Here are your cards.”' },
      about: {
        zh: '先听仔细，再一张一张讲给你听。',
        en: 'Listens carefully first, then recites it card by card.',
      },
    },
    facts: [
      {
        label: statusLabel,
        value: { zh: '本站标为搁置。README 里仍有使用说明', en: 'Listed here as on hold. The README still explains how to run it' },
        href: 'https://github.com/Beastry/jiyi-mianbao/blob/main/README.md',
      },
      { label: platformLabel, value: { zh: 'Python 3.10 或更高', en: 'Python 3.10 or later' } },
      {
        label: licenseLabel,
        value: { zh: 'GPL-3.0-only', en: 'GPL-3.0-only' },
        href: 'https://github.com/Beastry/jiyi-mianbao/blob/main/LICENSE',
      },
    ],
    zh: ['jiyi-mianbao/'],
    en: 'jiyi-mianbao/en/',
  },
];

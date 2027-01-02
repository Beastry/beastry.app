export type MarkName =
  | 'octopus'
  | 'cat'
  | 'mouse'
  | 'fox'
  | 'owl'
  | 'chameleon'
  | 'bee'
  | 'squirrel'
  | 'kangaroo'
  | 'bookworm'
  | 'elephant'
  | 'mockingbird';

/** Product maturity on the mother-brand site. */
export type ProductStatus = 'beta' | 'developing' | 'onhold';

export const statusMeta: Record<
  ProductStatus,
  { zh: string; en: string; order: number }
> = {
  beta: { zh: '公测', en: 'Beta', order: 0 },
  developing: { zh: '开发中', en: 'In development', order: 1 },
  onhold: { zh: '搁置', en: 'On hold', order: 2 },
};

/** Versions below were read from GitHub on this date. The page can refresh those words later. Download links use /download/<slug>. */
export const sourcesChecked = '2026-11-23';

export interface ProductLogo {
  src: string;
  altZh: string;
  altEn: string;
  /** Where the file was taken from. */
  source: string;
  /** Smaller copy made by scripts/optimize-images.mjs, used on pages. */
  webSrc?: string;
}

export interface ProductShot {
  src: string;
  /** English-page file, when the product site ships a separate screenshot. */
  srcEn?: string;
  width: number;
  height: number;
  altZh: string;
  altEn: string;
  source: string;
  noteZh?: string;
  noteEn?: string;
  /** Responsive copies made by scripts/optimize-images.mjs, used on pages. */
  srcset?: string;
  /** English-page srcset, when the screenshot differs by language. */
  srcsetEn?: string;
  /** The capture carries its own window shadow in a transparent margin, so it gets no card behind it. */
  floating?: boolean;
}

export type ReleasePattern = 'stow' | 'mijiabar' | 'octoshot';

export interface ProductDownload {
  version: string;
  published: string;
  assetName: string;
  /** Stable path on this site, such as `/download/stow`. A Pages Function redirects it to the current DMG. */
  href: string;
  repo: string;
  pattern: ReleasePattern;
  requirementsZh: string;
  requirementsEn: string;
  /** Short stage facts. The same support the requirements paragraph already states. */
  osZh: string;
  osEn: string;
  chipZh: string;
  chipEn: string;
  installZh: string;
  installEn: string;
  releaseUrl: string;
  /** Sentences after the release version, date, and filename. */
  sourceRestZh: string;
  sourceRestEn: string;
}

export interface SourcedLink {
  href: string;
  /** English counterpart, when the target has one. */
  hrefEn?: string;
  zh: string;
  en: string;
}

export interface Product {
  slug: string;
  name: string;
  aka?: string;
  /** English for `aka`, when it is a remark rather than a second name. */
  akaEn?: string;
  mark: MarkName;
  /** What the old placeholder drawing depicted. Not shown when a real logo exists. */
  markLabel: string;
  status: ProductStatus;
  /** One plain sentence that says what the app does, for someone who has never heard of it. */
  summaryZh: string;
  summaryEn: string;
  detailZh: string;
  detailEn: string;
  /** Primary card link: product site when migrated, else GitHub. */
  href: string;
  /** English product page, when it differs from `href`. */
  hrefEn?: string;
  github: string;
  platform: string;
  /** Short factual caveat shown on the card. */
  noteZh?: string;
  noteEn?: string;
  logo?: ProductLogo;
  shot?: ProductShot;
  download?: ProductDownload;
  /** Prefilled GitHub issue for a defect. Separate from suggestions. */
  bugUrl: string;
  /** Prefilled GitHub issue for a suggestion. Not a new-product idea. */
  suggestUrl: string;
  extraLinks?: SourcedLink[];
}

function issueLinks(repo: string): Pick<Product, 'bugUrl' | 'suggestUrl'> {
  const base = `https://github.com/${repo}/issues/new`;
  return {
    bugUrl: `${base}?title=Bug%3A%20`,
    suggestUrl: `${base}?title=Suggestion%3A%20`,
  };
}

export const site = {
  name: 'Beastry',
  url: 'https://beastry.app',
  github: 'https://github.com/Beastry',
  ideas: 'https://github.com/Beastry/ideas',
  ideaIssue: 'https://github.com/Beastry/ideas/issues/new?template=idea.yml',
  x: {
    handle: '@beastryapp',
    href: 'https://x.com/beastryapp',
  },
  emails: [
    {
      address: 'hello@beastry.app',
      labelZh: '一般事宜',
      labelEn: 'General',
    },
    {
      address: 'community@beastry.app',
      labelZh: '社区',
      labelEn: 'Community',
    },
    {
      address: 'security@beastry.app',
      labelZh: '安全',
      labelEn: 'Security',
    },
  ],
} as const;

/** Paths without a language. Header adds /zh or /en. */
export const navLinks = [
  { href: '/projects', zh: '作品', en: 'Works' },
  { href: '/#downloads', zh: '下载', en: 'Download' },
  { href: '/community', zh: '参与', en: 'Take part' },
  { href: '/about', zh: '关于', en: 'About' },
] as const;

export const products: Product[] = [
  {
    slug: 'stow',
    name: 'Stow',
    mark: 'squirrel',
    markLabel: '松鼠',
    status: 'beta',
    summaryZh: '压缩包工具：先看里面有什么，再取出需要的文件。',
    summaryEn: 'An archive tool: look inside first, then take out only what you need.',
    detailZh:
      '原生 macOS 应用。不用解压，就能浏览、搜索和预览里面的文件。打包时说清楚给谁用，Stow 会让对方的电脑也能打开。免费、开源。',
    detailEn:
      'A native macOS app. Browse, search, and preview files without extracting the archive. Say who a new archive is for, and Stow makes sure it opens on their computer too. Free and open source.',
    href: '/stow/',
    github: 'https://github.com/Beastry/stow',
    platform: 'macOS',
    logo: {
      src: '/stow/favicon.svg',
      altZh: 'Stow 应用图标',
      altEn: 'Stow app icon',
      source: 'https://github.com/Beastry/stow/blob/main/website/favicon.svg',
    },
    shot: {
      src: '/stow/assets/grid-light.webp',
      width: 2224,
      height: 1438,
      altZh: 'Stow 浏览压缩包中的照片文件夹',
      altEn: 'Stow browsing a photos folder inside an archive',
      source: 'https://github.com/Beastry/stow/blob/main/website/assets/grid-light.webp',
      srcset: '/media/stow-grid-light-640.webp 640w, /media/stow-grid-light-1280.webp 1280w',
      floating: true,
    },
    download: {
      version: 'v0.1.27',
      published: '2026-12-28',
      assetName: 'Stow-0.1.27.dmg',
      href: '/download/stow',
      repo: 'Beastry/stow',
      pattern: 'stow',
      requirementsZh: 'macOS 26 或更高。Apple 芯片和 Intel 都可以。',
      requirementsEn: 'macOS 26 or later. Apple silicon and Intel.',
      osZh: 'macOS 26 或更高',
      osEn: 'macOS 26 or later',
      chipZh: 'Apple 芯片和 Intel',
      chipEn: 'Apple silicon and Intel',
      installZh:
        '下载 DMG，把 Stow 拖进“应用程序”。也可以用 Homebrew：brew install --cask beastry/tap/stow。',
      installEn:
        'Download the DMG and drag Stow to Applications. Or: brew install --cask beastry/tap/stow.',
      releaseUrl: 'https://github.com/Beastry/stow/releases/tag/v0.1.27',
      sourceRestZh:
        '系统要求与安装步骤来自仓库 README。Homebrew cask 于 2026-12-29 核对为 0.1.27，且 depends_on macos: tahoe。',
      sourceRestEn:
        'Requirements and install steps are from the repo README. The Homebrew cask was checked on 2026-12-29: version 0.1.27, and it depends on macOS Tahoe.',
    },
    ...issueLinks('Beastry/stow'),
    extraLinks: [
      {
        href: 'https://github.com/Beastry/stow/blob/main/ROADMAP.md',
        zh: '路线图',
        en: 'Roadmap',
      },
      {
        href: 'https://github.com/Beastry/stow/blob/main/DEVELOPING.md',
        zh: '从源码构建',
        en: 'Build from source',
      },
    ],
  },
  {
    slug: 'mijiabar',
    name: 'MijiaBar',
    mark: 'cat',
    markLabel: '猫',
    status: 'beta',
    summaryZh: '在 Mac 菜单栏里控制米家设备。',
    summaryEn: 'Control your Mi Home devices from the Mac menu bar.',
    detailZh:
      '可以查看设备状态，也可以通过命令行和 MCP 把设备交给 Agent 控制。扫码登录，凭据留在系统钥匙串。',
    detailEn:
      'See the state of each device, or let an agent control them through the CLI and MCP. Sign-in is a QR code; credentials stay in the Keychain.',
    href: '/mijiabar/zh-CN',
    hrefEn: '/mijiabar/',
    github: 'https://github.com/Beastry/MijiaBar',
    platform: 'macOS',
    noteZh: '非官方，与小米公司无关。',
    noteEn: 'Unofficial. Not affiliated with Xiaomi.',
    logo: {
      src: '/mijiabar/assets/icon.png',
      altZh: 'MijiaBar 的蓝色小屋图标。燕子只是页面上的插画。',
      altEn: 'MijiaBar blue house icon. The swallow is an illustration on the page.',
      source: 'public/mijiabar/assets/icon.png, the shipping app icon. The swallow illustration is public/media/mijiabar-swallow.png.',
      webSrc: '/media/mijiabar-icon-144.webp',
    },
    shot: {
      src: '/media/mijiabar-list-light.webp',
      width: 720,
      height: 1120,
      altZh: 'MijiaBar 浅色设备列表',
      altEn: 'MijiaBar device list in light mode',
      source: 'https://files.neardws.com/mijiabar/readme/list-light.webp',
    },
    download: {
      version: 'v0.1.16',
      published: '2026-11-11',
      assetName: 'MijiaBar-0.1.16.dmg',
      href: '/download/mijiabar',
      repo: 'Beastry/MijiaBar',
      pattern: 'mijiabar',
      requirementsZh: 'macOS 14 或更高。Apple 芯片和 Intel 都可以。',
      requirementsEn: 'macOS 14 or later. Apple silicon and Intel.',
      osZh: 'macOS 14 或更高',
      osEn: 'macOS 14 or later',
      chipZh: 'Apple 芯片和 Intel',
      chipEn: 'Apple silicon and Intel',
      installZh:
        '下载 DMG，把 MijiaBar 拖进“应用程序”再打开。第一次控制设备时允许“本地网络”。',
      installEn:
        'Download the DMG, drag MijiaBar to Applications, and open it. Allow Local Network the first time you control a device.',
      releaseUrl: 'https://github.com/Beastry/MijiaBar/releases/tag/v0.1.16',
      sourceRestZh: '系统要求与安装步骤来自 Beastry/MijiaBar README。',
      sourceRestEn: 'Requirements and install steps are from the Beastry/MijiaBar README.',
    },
    ...issueLinks('Beastry/MijiaBar'),
    extraLinks: [
      {
        href: 'https://github.com/Beastry/MijiaBar/blob/main/docs/AGENT_SETUP.zh-CN.md',
        hrefEn: 'https://github.com/Beastry/MijiaBar/blob/main/docs/AGENT_SETUP.md',
        zh: 'Agent 安装说明',
        en: 'Agent setup',
      },
    ],
  },
  {
    slug: 'octoshot',
    name: 'Octoshot',
    aka: '一酱',
    mark: 'octopus',
    markLabel: '章鱼',
    status: 'beta',
    summaryZh: '截图、长截图和录屏工具，AI 在你的 Mac 上运行。',
    summaryEn: 'Screenshots, scrolling captures, and screen recording, with AI that runs on your Mac.',
    detailZh:
      '原生 macOS 应用，常驻菜单栏。可以截取区域、窗口和全屏。正式发布版面向 Apple Silicon。',
    detailEn:
      'A native macOS app that stays in the menu bar. Capture a region, a window, or the full screen. The release build targets Apple Silicon.',
    href: '/octoshot/zh/',
    hrefEn: '/octoshot/en/',
    github: 'https://github.com/Beastry/Octoshot',
    platform: 'macOS',
    logo: {
      src: '/octoshot/brand/logo.svg',
      altZh: '一酱，Octoshot 的红章鱼标志',
      altEn: '一酱, the Octoshot red-octopus mark',
      source: 'https://github.com/Beastry/Octoshot/blob/main/website/public/brand/logo.svg',
    },
    shot: {
      src: '/media/h/octoshot-zh-hero-home-640-cab055ec.webp',
      srcEn: '/media/h/octoshot-en-hero-home-640-6f423218.webp',
      srcset: '/media/h/octoshot-zh-hero-home-640-cab055ec.webp 1x, /media/h/octoshot-zh-hero-home-1280-f62e2ed1.webp 2x',
      srcsetEn: '/media/h/octoshot-en-hero-home-640-6f423218.webp 1x, /media/h/octoshot-en-hero-home-1280-641f17c3.webp 2x',
      width: 1440,
      height: 900,
      altZh: 'Octoshot 官网的捕获界面画面',
      altEn: 'Capture scene from the Octoshot site',
      source:
        'https://github.com/Beastry/Octoshot/blob/main/website/public/screenshots/zh/hero-web.webp and website/public/screenshots/en/hero-web.webp',
      noteZh: '画面按界面生成，不是手动截图',
      noteEn: 'Generated from the app’s interface, not a hand-taken screenshot',
    },
    download: {
      version: 'v0.3.3',
      published: '2026-11-14',
      assetName: 'Octoshot-v0.3.3-macOS.dmg',
      href: '/download/octoshot',
      repo: 'Beastry/Octoshot',
      pattern: 'octoshot',
      requirementsZh:
        'macOS 14 或更高，只支持 Apple 芯片；Intel Mac 请留在旧版。截图需要允许屏幕录制。',
      requirementsEn:
        'macOS 14 or later, on Apple silicon only. Intel Macs should stay on an older build. Capturing needs Screen Recording permission.',
      osZh: 'macOS 14 或更高',
      osEn: 'macOS 14 or later',
      chipZh: '正式版仅 Apple 芯片',
      chipEn: 'Apple silicon only',
      installZh: '从 GitHub 下载发行版，打开 Octoshot.app，按提示允许屏幕录制。',
      installEn: 'Download the GitHub release, open Octoshot.app, and allow Screen Recording when prompted.',
      releaseUrl: 'https://github.com/Beastry/Octoshot/releases/tag/v0.3.3',
      sourceRestZh: 'macOS 14 与安装步骤来自官网“快速开始”；芯片范围来自仓库 README。',
      sourceRestEn:
        'macOS 14 and the install steps are from the site’s Getting started page. The chip note is from the repo README.',
    },
    ...issueLinks('Beastry/Octoshot'),
    extraLinks: [
      {
        href: 'https://github.com/Beastry/Octoshot/blob/main/README.md#%E8%B7%AF%E7%BA%BF%E5%9B%BE',
        zh: '路线图',
        en: 'Roadmap',
      },
      {
        href: '/octoshot/zh/docs/getting-started/',
        hrefEn: '/octoshot/en/docs/getting-started/',
        zh: '快速开始',
        en: 'Getting started',
      },
    ],
  },
  {
    slug: 'mimbird',
    name: 'Mimbird',
    mark: 'mockingbird',
    markLabel: '小嘲鸫',
    status: 'developing',
    summaryZh: '按住 Fn 键，开口说话，文字就出现在光标处。',
    summaryEn: 'Hold Fn, talk, and the text appears where you were typing.',
    detailZh:
      '语音就在你的 Mac 上识别，用的是 Apple 的语音识别功能，不需要账号，也不需要密钥。每次听写结束，它都会告诉你文字是已插入、已发送，还是只拷贝到了剪贴板。',
    detailEn:
      'It recognizes speech on your Mac with Apple’s speech recognition, without an account or a key. When a dictation ends, it tells you whether your text was inserted, sent, or only copied.',
    href: '/mimbird/',
    hrefEn: '/mimbird/en/',
    github: 'https://github.com/Beastry/mimbird',
    logo: {
      src: '/media/h/mimbird-icon-717b8833.svg',
      altZh: 'Mimbird 的图标：黄底上的一只小嘲鸫，尾巴是文字光标',
      altEn: 'Mimbird’s icon: a mockingbird on yellow, with a text cursor for a tail',
      source: 'https://github.com/Beastry/mimbird/blob/a6cb039/Website/assets/icon.svg',
    },
    platform: 'macOS',
    noteZh: '到目前为止，只用合成语音和模拟的 App 测试过。接下来才是真实的声音、麦克风和 App。',
    noteEn: 'So far, tested only with synthetic speech and simulated apps. Tests with real voices, microphones, and apps come next.',
    ...issueLinks('Beastry/mimbird'),
    extraLinks: [
      {
        href: 'https://github.com/Beastry/mimbird/issues/14',
        zh: '还没测试的部分',
        en: 'What is still untested',
      },
    ],
  },
  {
    slug: 'agentkey',
    name: 'AgentKey',
    mark: 'owl',
    markLabel: '猫头鹰',
    status: 'developing',
    summaryZh: '给你和 AI Agent 用的密码库。',
    summaryEn: 'A password vault for you and your AI agents.',
    detailZh:
      '自己的设备之间端到端加密同步，不经过云。Agent 取用密钥需要你用 Touch ID 或 Apple Watch 批准。',
    detailEn:
      'Your devices sync with each other, encrypted end to end, with no cloud in between. An agent only receives a secret after you approve it with Touch ID or Apple Watch.',
    href: '/agentkey/',
    hrefEn: '/agentkey/en/',
    github: 'https://github.com/Beastry/AgentKey',
    logo: {
      src: '/media/agentkey-icon.png',
      altZh: 'AgentKey 的钥匙标志，本站预览。猫头鹰是旁边的插画。',
      altEn: 'AgentKey key mark, a preview on this site. The owl is the illustration beside the text.',
      source: 'Tool mark drawn for this website preview. The owl is public/media/agentkey-owl.png. Not from the AgentKey repo.',
      webSrc: '/media/agentkey-icon-144.webp',
    },
    platform: 'Apple',
    noteZh: 'README 写明尚未经过安全审计。',
    noteEn: 'Its README says it has not been security-audited.',
    ...issueLinks('Beastry/AgentKey'),
    extraLinks: [
      {
        href: 'https://github.com/Beastry/AgentKey/blob/main/README.md',
        zh: 'README 里的状态',
        en: 'Status in the README',
      },
      {
        href: 'https://github.com/Beastry/AgentKey/blob/main/SECURITY.md',
        zh: '安全说明',
        en: 'Security notes',
      },
    ],
  },
  {
    slug: 'splatty',
    name: 'Splatty',
    mark: 'chameleon',
    markLabel: '变色龙',
    status: 'developing',
    summaryZh: '把收藏品的照片变成 3D，在手机里转着看。',
    summaryEn: 'Turns photos of your collectibles into 3D you can spin on your phone.',
    detailZh:
      '从多个角度拍下手办、徽章、积木等收藏，在家里的 Apple Silicon Mac 上训练成 3D 高斯泼溅（Gaussian Splatting）。',
    detailEn:
      'Photograph figures, badges, or bricks from several angles, then train a 3D Gaussian splat on an Apple Silicon Mac at home.',
    href: '/splatty/',
    hrefEn: '/splatty/en/',
    github: 'https://github.com/Beastry/Splatty',
    logo: {
      src: '/media/splatty-icon.png',
      altZh: 'Splatty 的泼溅扫描标志，本站预览。变色龙是旁边的插画。',
      altEn: 'Splatty splat mark, a preview on this site. The chameleon is the illustration beside the text.',
      source: 'Tool mark drawn for this website preview. The chameleon is public/media/splatty-chameleon.png. Not from the Splatty repo.',
      webSrc: '/media/splatty-icon-144.webp',
    },
    platform: 'iPhone · Mac',
    noteZh: '还在早期，接口可能会变。',
    noteEn: 'Early work. Interfaces may still change.',
    ...issueLinks('Beastry/Splatty'),
    extraLinks: [
      {
        href: 'https://github.com/Beastry/Splatty/blob/main/docs/architecture.md',
        zh: '架构说明',
        en: 'Architecture',
      },
      {
        href: 'https://github.com/Beastry/Splatty/blob/main/CONTRIBUTING.md',
        zh: '贡献说明',
        en: 'Contributing',
      },
    ],
  },
  {
    slug: 'letterbee',
    name: 'LetterBee',
    aka: '纸短情长',
    mark: 'bee',
    markLabel: '蜜蜂',
    status: 'developing',
    summaryZh: '一款写信的网页应用，信要过一阵才会送到。',
    summaryEn: 'A web app for letters that take their time to arrive.',
    detailZh:
      '写信、寄出、按距离等待，再拆信。它故意不快。',
    detailEn:
      'Write, send, wait, and open. The wait depends on the distance, and it is slow on purpose.',
    href: '/zh/letterbee/',
    hrefEn: '/en/letterbee/',
    github: 'https://github.com/Beastry/LetterBee',
    logo: {
      src: '/media/letterbee-icon.png',
      altZh: 'LetterBee 的信封标志，本站预览。蜜蜂是旁边的插画。',
      altEn: 'LetterBee envelope mark, a preview on this site. The bee is the illustration beside the text.',
      source: 'Tool mark drawn for this website preview. The bee is public/media/letterbee.png. Not from the LetterBee repo.',
      webSrc: '/media/letterbee-icon-144.webp',
    },
    platform: 'Web',
    noteZh: '计划先做一个能内测的网页版。',
    noteEn: 'The plan is a web app for internal testing first.',
    ...issueLinks('Beastry/LetterBee'),
    extraLinks: [
      {
        href: 'https://github.com/Beastry/LetterBee/blob/main/docs/development-plan.md',
        zh: '开发规划',
        en: 'Development plan',
      },
    ],
  },
  {
    slug: 'clipboard',
    name: 'clipboard',
    aka: '暂定名',
    akaEn: 'temporary name',
    mark: 'kangaroo',
    markLabel: '袋鼠',
    status: 'developing',
    summaryZh: '剪贴板管理工具。',
    summaryEn: 'A clipboard manager.',
    detailZh:
      '计划做成类似 Paste 的原生 macOS 应用。仓库目前只有 README 标题。',
    detailEn:
      'Planned as a native macOS app, similar to Paste. The repository has only a README title so far.',
    href: '/clipboard/',
    hrefEn: '/clipboard/en/',
    github: 'https://github.com/Beastry/clipboard',
    platform: 'macOS',
    noteZh: '暂定名。仓库还没有许可证文件。',
    noteEn: 'Temporary name. The repository has no license file yet.',
    logo: {
      src: '/media/clipboard-icon.png',
      altZh: 'clipboard 的剪贴板标志，本站预览。袋鼠是旁边的插画。名字仍是暂定。',
      altEn: 'Clipboard mark, a preview on this site. The kangaroo is the illustration beside the text. The name is still temporary.',
      source: 'Tool mark drawn for this website preview. The kangaroo is public/media/clipboard-kangaroo.png. The clipboard repo has no logo.',
      webSrc: '/media/clipboard-icon-144.webp',
    },
    ...issueLinks('Beastry/clipboard'),
  },
  {
    slug: 'pdf-reader',
    name: 'pdf-reader',
    aka: '暂定名',
    akaEn: 'temporary name',
    mark: 'bookworm',
    markLabel: '书虫',
    status: 'developing',
    summaryZh: '管理、阅读和编辑 PDF。',
    summaryEn: 'Manage, read, and edit PDFs.',
    detailZh:
      '仓库目前只有 README 标题，还没有写在哪些平台上运行。',
    detailEn:
      'The repository has only a README title so far, and does not name a platform.',
    href: '/pdf-reader/',
    hrefEn: '/pdf-reader/en/',
    github: 'https://github.com/Beastry/pdf-reader',
    platform: '—',
    noteZh: '暂定名。仓库还没有许可证文件。',
    noteEn: 'Temporary name. The repository has no license file yet.',
    logo: {
      src: '/media/pdf-reader-icon.png',
      altZh: 'pdf-reader 的文档标志，本站预览。书虫是旁边的插画。名字仍是暂定。',
      altEn: 'Document mark for pdf-reader, a preview on this site. The bookworm is the illustration beside the text. The name is still temporary.',
      source: 'Tool mark drawn for this website preview. The bookworm is public/media/pdf-reader-bookworm.png. The pdf-reader repo has no logo.',
      webSrc: '/media/pdf-reader-icon-144.webp',
    },
    ...issueLinks('Beastry/pdf-reader'),
  },
  {
    slug: 'jiyi-mianbao',
    name: '记忆面包',
    aka: 'jiyi-mianbao',
    mark: 'elephant',
    markLabel: '大象',
    status: 'onhold',
    summaryZh: '把 B 站视频做成 Anki 卡组和小红书卡片。',
    summaryEn: 'Turns a Bilibili video into an Anki deck and Xiaohongshu cards.',
    detailZh:
      'Anki 卡组从视频字幕生成，带时间戳。也可以从本地字幕文件开始。',
    detailEn:
      'The Anki deck is made from the video’s subtitles, with timestamps. Local subtitle files work too.',
    href: '/jiyi-mianbao/',
    hrefEn: '/jiyi-mianbao/en/',
    github: 'https://github.com/Beastry/jiyi-mianbao',
    logo: {
      src: '/media/jiyi-icon.png',
      altZh: '记忆面包的卡片标志，本站预览。大象是旁边的插画。',
      altEn: 'Card mark for 记忆面包, a preview on this site. The elephant is the illustration beside the text.',
      source: 'Tool mark drawn for this website preview. The elephant is public/media/jiyi-elephant.png. Not from the jiyi-mianbao repo.',
      webSrc: '/media/jiyi-icon-144.webp',
    },
    platform: 'Python',
    noteZh: '本站标为搁置，README 里仍有使用说明。',
    noteEn:
      'Listed here as on hold. Its README still explains how to run it.',
    ...issueLinks('Beastry/jiyi-mianbao'),
  },
];

/** The second name in the page's language. Remarks such as “temporary name” are translated. */
export function productAka(product: Pick<Product, 'aka' | 'akaEn'>, lang: 'zh' | 'en'): string | undefined {
  return lang === 'en' ? (product.akaEn ?? product.aka) : product.aka;
}

/** Product page in the visitor's language. */
export function productHref(product: Pick<Product, 'href' | 'hrefEn'>, lang: 'zh' | 'en'): string {
  return lang === 'en' && product.hrefEn ? product.hrefEn : product.href;
}

/** Sourced link in the visitor's language. */
export function linkHref(link: Pick<SourcedLink, 'href' | 'hrefEn'>, lang: 'zh' | 'en'): string {
  return lang === 'en' && link.hrefEn ? link.hrefEn : link.href;
}

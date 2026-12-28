# 部署和语言跳转

从 README 移到这里的细节：两个语言的地址怎么来，网站怎么发布。写代码的规矩在 [`AGENTS.md`](../AGENTS.md)。

## 中英文两个站

- 中文在 `/zh/…`，英文在 `/en/…`。根路径 `/` 和旧地址（`/projects`、`/help`、`/community`、`/about`、`/agents`，含末尾斜杠）由 Pages Function 做 **302**：先看语言开关写入的 Cookie `beastry-lang`，再看请求头 `Accept-Language`，都没有可用偏好时去 `/zh`。已在 `/zh` 或 `/en` 下的地址不再协商。`/zh/` 和 `/en/` 仍 301 到去掉斜杠的地址。
- 页面仍在 `src/pages/[lang]/` 里中英并排书写（`<span lang="zh-Hans">…</span><span lang="en">…</span>`）。构建时 [`src/middleware.ts`](../src/middleware.ts) 删掉不属于当前语言的元素，所以每个发布页只带一种语言。加了 `data-keep-lang` 的元素两边都保留。
- 链接用 [`src/i18n.ts`](../src/i18n.ts) 的 `localize(lang, '/projects')` 生成。语言跳转的逻辑在 [`src/lib/negotiate.ts`](../src/lib/negotiate.ts)，由 [`functions/_middleware.ts`](../functions/_middleware.ts) 在请求时执行。`public/_redirects` 读不到 `Accept-Language`，所以不要把这些路径再写成 301。
- 首页和作品页的图片用的是 [`scripts/optimize-images.mjs`](../scripts/optimize-images.mjs) 生成的 WebP 小图；改了原图后运行 `node scripts/optimize-images.mjs` 重新生成。按显示尺寸裁出的副本由 [`scripts/size-page-images.mjs`](../scripts/size-page-images.mjs) 生成。松鼠和燕子的替换图用内容哈希文件名（`/media/h/…`），不要在原来的 URL 上盖写。

## 部署到 Cloudflare Pages

1. Cloudflare 控制台打开 **Workers & Pages → Create → Pages → Connect to Git**。
2. 选择 `Beastry/beastry.app`，生产分支用 `main`。
3. 构建设置：
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Node 版本由仓库里的 `.node-version`（26.14.0）决定，不必另设。如果 Pages 项目里设过环境变量 `NODE_VERSION`，删掉它或改成同一个版本，免得两处不一致。不要设成 `22` 这样的大版本号，Astro 7.4 需要 22.23.4 或更新。
5. 自定义域名绑定 `beastry.app`。

构建命令仍是 `npm run build`，输出目录仍是 `dist`。语言跳转和固定下载地址是仓库根目录的 Pages Function（`functions/`），不是 Astro 的 Cloudflare 服务端适配器。`public/_routes.json` 会进 `dist`。它让 `/`、上面的旧路径，以及 `/download/stow`、`/download/mijiabar`、`/download/octoshot`（含末尾斜杠）进入 Function。`/stow/`、`/mijiabar/`、`/octoshot/`、`/llms.txt` 以及已经带 `/zh`、`/en` 的页面不经过它。下载地址由 `functions/download/[product].ts` 读取 GitHub 上最新的正式版（非 draft、非 prerelease），302 到那个 DMG。GitHub 的 API 对匿名请求有次数限制，可能拒绝回答；这时改为跟随 github.com 上的 `releases/latest` 链接，从版本号得出安装包的文件名，并确认文件存在；再不行，就用最近一次找到的安装包（最多记住 7 天）。都找不到时，302 到该仓库的 `releases/latest` 页面，不返回 404。响应头 `X-Release-From` 写明用了哪种方式。不需要额外的 Cloudflare 密钥或变量。

`/zh/stow` 这类带语言前缀的产品猜测不是母站页面。`public/_redirects` 用 301 把它们送到已经存在的产品地址：`/zh/mijiabar` → `/mijiabar/zh-CN`，`/en/octoshot` → `/octoshot/en/`。Stow 还没有中文产品页，所以 `/zh/stow` 去 `/stow/`。能打开的产品地址不在这张表里。

已登录 Wrangler 时，也可以在本地构建后直接上传：

```bash
npm run build
npx wrangler pages deploy dist --project-name beastry-app
```

## GitHub Pages

同一份 `dist/` 可以交给 GitHub Pages。用 Actions 时，把 `npm run build` 的 `dist` 目录作为 Pages artifact 上传即可。Cloudflare Pages 是这个站点的首选。

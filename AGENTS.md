# AGENTS.md

Instructions for coding agents (Codex, Claude Code, Cursor, and similar) working in **Beastry/beastry.app**, the source of <https://beastry.app>. People are welcome to read it too.

This file covers this repository only. Each product repository (Stow, MijiaBar, Octoshot, …) has its own rules; a file inside that repository wins over anything here or on the site. Do not create `AGENTS.md` or `CONTRIBUTING.md` in other repositories to match this one.

## What this is

- A static [Astro](https://astro.build) site, deployed to Cloudflare Pages. There is no account system or database. The only server code is the two Pages Functions below.
- The mother site is published twice: Chinese under `/zh/…`, English under `/en/…`.
- `/` and the old unprefixed paths (`/projects`, `/help`, `/community`, `/about`, `/agents`) are answered by a Pages Function (`functions/_middleware.ts`) with a **302** chosen from the `beastry-lang` cookie, then `Accept-Language`, else `/zh`. `public/_routes.json` limits which paths reach that function.
- `/download/stow`, `/download/mijiabar`, and `/download/octoshot` are answered by a second Pages Function (`functions/download/[product].ts`) with a **302** to the newest release’s DMG, or to that repository’s `releases/latest` page when no installer can be found. GitHub’s API may refuse, so the function has two more ways to find it. If a product changes how it names its DMG, change `installerName()` in `src/lib/releases.ts`. Download buttons link to these addresses.
- `public/` also carries imported product sites (`stow/`, `mijiabar/`, `octoshot/`) and generated intro pages for products that have no site yet (`mimbird/`, `agentkey/`, `splatty/`, `letterbee/`, `zh/letterbee/`, `en/letterbee/`, `clipboard/`, `pdf-reader/`, `jiyi-mianbao/`, with English at `<name>/en/`). All of them share one frame; see “Product pages” below.

## Setup and commands

Astro 7.4 needs **Node.js 22.23.4 or newer** (`engines` in `package.json`). An older Node 22 fails at `npm run build` with “Node.js vX is not supported by Astro”. `.node-version` pins the exact release Cloudflare Pages builds with (26.14.0, the current LTS); version managers such as fnm read it too. Never shorten it to a bare major such as `22`, which can resolve to a release Astro refuses. If you raise the pin, keep it at or above the highest `engines.node` in `package-lock.json`.

```bash
npm ci
npm run dev       # http://localhost:4321 (with trailingSlash 'never', open /agentkey/index.html, not /agentkey/)
npm test          # node:test suites in tests/
npm run build     # static output in dist/
npm run check     # astro check (types)
npm run preview   # serve dist/ (no Pages Functions: / uses the inline fallback in src/pages/index.astro, and /download/… is a 404)
```

Image tools (need `sharp`, already a transitive dependency):

```bash
node scripts/optimize-images.mjs     # web-sized copies of brand marks, mascots, and icons
node scripts/size-page-images.mjs    # display-sized copies under public/media/h/ and the matching 301s
```

Product pages:

```bash
node scripts/product-pages.mjs           # write the shared parts of every product page
node scripts/product-pages.mjs --check   # list pages that are out of date
node scripts/import-stow.mjs --check     # say whether Stow's page has changed in Beastry/stow since our copy
node scripts/import-stow.mjs             # merge those changes into public/stow/
```

## Where things live

| Path | What it is |
| --- | --- |
| `src/pages/[lang]/*.astro` | The mother-site pages: home, works (`projects`), help, take part (`community`), about, for agents |
| `src/pages/index.astro`, `src/pages/404.astro` | Root fallback and the only page that carries both languages |
| `src/layouts/Base.astro` | `<head>`, canonical and `hreflang`, Open Graph, the release refresher script |
| `src/components/` | Header, Footer, `ProductStage` (home carousel), `ProjectRow`, `DownloadList`, `ContactList` |
| `src/data/site.ts` | **Single source of product facts**: status, copy, links, logos, screenshots, pinned downloads |
| `src/i18n.ts`, `src/middleware.ts`, `src/lib/keep-language.ts` | Language helpers and the build step that keeps one language per page |
| `src/lib/cocreate.ts` | Take part page: reads public GitHub data in the browser and renders the boards |
| `src/lib/negotiate.ts`, `functions/_middleware.ts` | Language negotiation for `/` and old paths |
| `src/lib/download.ts`, `src/lib/releases.ts`, `functions/download/[product].ts` | Fixed download addresses and the match between a release and its installer |
| `src/styles/global.css` | All mother-site styles (tokens, layout, dark mode, motion) |
| `public/_redirects`, `public/_headers`, `public/_routes.json` | Cloudflare Pages redirects, headers, and Function routing |
| `public/llms.txt` | Stable link index for agents |
| `docs/asset-sources.md` | Where every product mark, screenshot, and pinned release came from |
| `README.md`, `README.en.md` | The same page in Chinese and English. A test checks that both list every work with the words and links in `site.ts` |
| `docs/deploying.md` | Publishing, language negotiation, and download addresses in detail (in Chinese) |

## Writing pages in two languages

- Author both languages side by side: `<span lang="zh-Hans">…</span><span lang="en">…</span>` (or the same `lang` on block elements). At build time `src/middleware.ts` removes the language that does not belong to the URL. Mark an element `data-keep-lang` to keep it on both sites (the language switch does this).
- Build internal links with `localize(lang, '/path')` from `src/i18n.ts`. Product links go through `productHref()` / `linkHref()` so English visitors get the English product page.
- English and Chinese should say the same thing with the same links. If the Chinese sentence links an address, the English one links it too.
- Astro compresses HTML: whitespace that contains a line break next to a tag disappears. In Chinese copy, a link placed on its own line ends up glued to the text around it. Keep the link on the same line as its neighbours, or write `{' '}` where a space must survive.
- Chinese spacing: a space between Han characters and Latin letters or digits (`macOS 26 或更高`, `以 GPL-3.0-only 授权`); no space between Han characters and a link whose text is also Chinese (`问题去<a>帮助</a>`).
- Never turn the negotiated paths into 301s in `public/_redirects`; `_redirects` cannot read `Accept-Language`.

## Facts and copy

- Every product fact is sourced. Change facts in `src/data/site.ts` and record the source in `docs/asset-sources.md` when an asset or a pinned release changes.
- Do not invent download counts, ratings, forums, accounts, security promises, or a product mark that was not verified. Tests check for some of these.
- The version, date, and filename in `site.ts` are what the page shows until the browser reads the latest GitHub release. Keep them those of a real, uploaded asset. The button itself uses `/download/<slug>`, never a versioned file.
- MijiaBar is unofficial and not affiliated with Xiaomi. AgentKey has not been security-audited. `clipboard` and `pdf-reader` are temporary names. Keep those notes wherever the product appears.
- Product drawings on this site (squirrel, swallow, 一酱, and the preview animals) are website art, not app icons. Mimbird’s bird is the exception: it is the app’s own mark, so it is never redrawn or recoloured. Keep the note that Mimbird has only been tested with synthetic speech and simulated apps wherever its status appears, until its repository says otherwise. The mother-brand mark (book with the pink rabbit, blue cat, and yellow bear) stands for Beastry only.

## Images

- Content-addressed files under `public/media/h/` are immutable and cached for a year. Never write new bytes to a URL the site already publishes; the scripts above publish a new hashed name and add the 301.
- `public/stow/favicon.svg`, `public/mijiabar/assets/icon.png`, and `public/octoshot/brand/logo.svg` are locked app icons; tests check their hashes.
- Give every `<img>` `width`, `height`, and a real `alt` in both languages. Serve display-sized WebP with `srcset`, not the original PNG.

## Layout and design rules

The look is one plain cream ground, charcoal ink, thin lines instead of boxes, and a coral button for the one main action on a page. The animals and the product pictures bring the colour. Keep changes inside this system.

- **Tokens.** Colours, fonts, and leading are custom properties at the top of `global.css`. Dark mode comes from `prefers-color-scheme` and the toggle (`data-theme` on `<html>`); `--plate` is the one surface behind product pictures. Both themes keep the same sizes and places. Check every change in both themes.
- **Type.** Chinese uses the system sans for headings and body. English uses Outfit for text and Newsreader for display headings. Display headings use `var(--display-leading)`, never the body leading. Sizes come from the `--type-*` steps or the body size; do not add others.
- **One left edge.** Page content starts at the `.wrap` edge, the same line as the header logo and the footer. Limit reading width with a `max-width` inside `.wrap`, or use `.prose-row` for a heading beside its text; do not centre a narrower wrapper.
- **Heading outline.** One `h1` per page, then `h2` for sections and `h3` inside them, without skipping a level. A kicker above the `h1` must not repeat it.
- **Targets.** Links and buttons that stand alone are at least 44px tall, as the header, footer, and link rows already are.
- **Phone.** At 720px and below the header takes two rows and scrolls away with the page. On wider screens it is sticky; `scroll-padding-top` keeps anchors such as `#downloads` clear of it.
- **Motion.** Motion is decoration. Keyframe animations (entrance, scroll reveal) animate the individual `translate`, `scale`, and `rotate` properties; the hover lift and press on controls use `transform`, so a hover never fights a running animation. Keep new motion on the same side of that split. Scroll-driven effects stay inside `@supports`. Anything that moves must also be switched off in the `prefers-reduced-motion` block at the end of the file.
- **Home carousel.** `ProductStage` is manual only: no autoplay, arrows and tabs and swipe, `inert` on hidden slides, and an `aria-live` announcement. Keep it that way.

## Product pages

- The works rail, top bar, footer, and the `?v=` addresses of shared files are written by `scripts/product-pages.mjs` between the `<!-- frame:… -->` comments of an imported page. The intro pages are written whole. Do not edit those parts by hand: change `src/data/site.ts` or `src/data/product-pages.ts`, then run the script. `npm test` fails when a page is out of date.
- Run the script after any change to `public/brand/product-frame.css`, `product-frame.js`, `product-theme.js`, or a product’s `beastry.css`. Those files are cached, and the script gives them a new `?v=`.
- Shared look goes in `product-frame.css`. Something only one product needs goes in that product’s `beastry.css`. The colours are the ones in `global.css`; a test compares them.
- One language a page. `/agentkey/` is Chinese and `/agentkey/en/` is English, and the same for `mimbird`, `splatty`, `clipboard`, `pdf-reader`, and `jiyi-mianbao`. Do not swap them: browsers have cached `/zh/agentkey` → `/agentkey/` as permanent.

## Imported product sites

`public/stow/`, `public/mijiabar/`, and `public/octoshot/` are copies of each product’s own site, plus the shared frame above, a first screen in the same layout, and the link fixes listed in `docs/asset-sources.md`. Keep edits small and in the same spirit; the product repositories own their design and copy. Their licenses are described in `LICENSES/README.md`. Tests lock several strings in these pages. Stow’s page is made in `website/` in Beastry/stow and public only here, at <https://beastry.app/stow/>; <https://beastry.github.io/stow/> leads to it. Bring changes over with `scripts/import-stow.mjs`, not by copying the page, so that what this site adds stays.

## Tests

`npm test` runs `tests/*.test.mjs` (listed in `package.json`). They guard routing, language handling, sourced facts, locked assets, and some CSS behaviour (reduced motion, carousel rules, font stacks). When a change is intentional, update the assertion to describe the new behaviour; do not delete a check to make it pass. Add new test files to the `test` script.

## Before you open a pull request

1. `npm test` and `npm run build` pass (with Node 22.23.4 or newer).
2. Look at what you changed in `/zh` and `/en`, light and dark, at about 375px and 1280px wide. Check the home carousel and the Take part boards if you touched them.
3. In the pull request, say what you ran and what you could not run.

One topic per pull request. Write commit messages and PR text in plain language, the way the existing history does.

## What still needs a person

Merging a pull request, deploying, publishing a release, and changing Cloudflare, DNS, or repository settings are decisions for a human maintainer. An agent may prepare the change; it does not merge, deploy, or publish. Questions go to community@beastry.app; vulnerabilities to security@beastry.app.

# Phase 1 asset and fact sources

Checked 2026-11-23 against the default branches and the files already in this site. The mother-brand animals are unchanged. The homepage drawings below are only for this site’s product stage.

## Mother brand

Kept as-is. Not used as a product mascot.

| File | What it is |
| --- | --- |
| `public/brand/mark.jpg` | Mother-brand mark |
| `public/brand/logo-lockup.jpg` | Wordmark plus book |
| `public/brand/mascots-row.jpg` | Older labeled row of drawn product characters (Octoshot, MijiaBar, mbread, AgentKey, Splatty, LetterBee). It is not the mother-brand book, and it is not shown. Products use their own marks. |

Same files as [Beastry/brand](https://github.com/Beastry/brand).

## Product marks and pictures

| Product | File on this site | Source |
| --- | --- | --- |
| Stow | `public/stow/favicon.svg` | [Beastry/stow `website/favicon.svg`](https://github.com/Beastry/stow/blob/main/website/favicon.svg), the same drawing as `Design/AppIcon.svg`. Refreshed 2026-11-30. The file is the squirrel app icon. The older lidded box is no longer `website/favicon.svg`. |
| Stow | `public/stow/assets/grid-light.webp` | [Beastry/stow `website/assets/grid-light.webp`](https://github.com/Beastry/stow/blob/main/website/assets/grid-light.webp) |
| MijiaBar | `public/mijiabar/assets/icon.png` | Icon already shown by the vendored product page. The app repo also has `Resources/AppIcon.icns`. |
| MijiaBar | `public/media/mijiabar-list-light.webp` | [files.neardws.com/mijiabar/readme/list-light.webp](https://files.neardws.com/mijiabar/readme/list-light.webp), the light-mode list image linked from the MijiaBar README |
| Octoshot | `public/octoshot/brand/logo.svg` | [Beastry/Octoshot `website/public/brand/logo.svg`](https://github.com/Beastry/Octoshot/blob/main/website/public/brand/logo.svg). The README describes this red octopus as 一酱. |
| Octoshot | `public/octoshot/screenshots/zh/hero-web.webp` | [Beastry/Octoshot `website/public/screenshots/zh/hero-web.webp`](https://github.com/Beastry/Octoshot/blob/main/website/public/screenshots/zh/hero-web.webp). The Chinese homepage uses this file. `public/octoshot/screenshots/README.md` says these scenes are generated to mirror the UI, not hand-captured screenshots. |
| Octoshot | `public/octoshot/screenshots/en/hero-web.webp` | [Beastry/Octoshot `website/public/screenshots/en/hero-web.webp`](https://github.com/Beastry/Octoshot/blob/main/website/public/screenshots/en/hero-web.webp). The English homepage uses this file. It was already on the site; the English works stage had been pointing at the Chinese file. |
| Octoshot license label | Landing eyebrows, open-source cards, and the free-of-charge FAQ | Current wording from [Beastry/Octoshot `website/src/i18n/ui.ts`](https://github.com/Beastry/Octoshot/blob/main/website/src/i18n/ui.ts) on 2026-11-23. [Pull request #129](https://github.com/Beastry/Octoshot/pull/129) merged 2026-11-14. The label links to [`LICENSE`](https://github.com/Beastry/Octoshot/blob/main/LICENSE), which is GNU GPL version 3. The earlier MIT notice stays in `LICENSES/MIT-upstream-snapshots.txt`. |

On 2026-11-23, AgentKey, Splatty, LetterBee, and 记忆面包 had no product site and no logo file in the places checked (repo root, docs, Support, Apps, public). LetterBee’s `public/` only has framework SVGs (`next.svg`, `vercel.svg`, and similar); those are not a product mark. Preview animals drawn later for this website are listed under “Mascot preview” below. They are not files from those repos.

## Releases shown until the browser can read GitHub

The download button address is `/download/stow`, `/download/mijiabar`, or `/download/octoshot`. `functions/download/[product].ts` reads the latest non-draft, non-prerelease GitHub release and redirects to its DMG. GitHub’s API answers 60 anonymous requests an hour for each address, so it can refuse. Then the function follows the `releases/latest` link on github.com, works out the installer’s name from the tag, and checks that the file is there. After that it uses the last installer it found, remembered for up to seven days. Only when all of that fails does the same address redirect to that repository’s `releases/latest` page. It does not 404. The `X-Release-From` header says which way was used (`cache`, `api`, `link`, `remembered`, or `nowhere`).

The version, date, and filename in the table are what the page shows until the browser reads `releases/latest`. They are not the button address. A product release does not require a new unversioned filename.

| Product | Words on the page | Published |
| --- | --- | --- |
| Stow | [Stow-0.1.27.dmg](https://github.com/Beastry/stow/releases/download/v0.1.27/Stow-0.1.27.dmg) | 2026-12-28 |
| MijiaBar | [MijiaBar-0.1.16.dmg](https://github.com/Beastry/MijiaBar/releases/download/v0.1.16/MijiaBar-0.1.16.dmg) | 2026-11-11 |
| Octoshot | [Octoshot-v0.3.3-macOS.dmg](https://github.com/Beastry/Octoshot/releases/download/v0.3.3/Octoshot-v0.3.3-macOS.dmg) | 2026-11-14 |

Stow’s own page, the MijiaBar pages, and the Octoshot pages use the same fixed addresses. Their scripts can still replace a button with the direct file after `releases/latest` loads. MijiaBar v0.1.16 and Octoshot v0.3.3 were still the latest non-draft releases on 2026-12-26. Stow’s page text names 0.1.27 until that script runs.

Requirements and install lines are copied from the Stow README, the MijiaBar README, the Octoshot getting-started page, and the Octoshot README. The Homebrew line is the Stow README command; the cask at [Beastry/homebrew-tap `Casks/stow.rb`](https://github.com/Beastry/homebrew-tap/blob/main/Casks/stow.rb) was version 0.1.27 and `depends_on macos: :tahoe` on 2026-12-29.

## Pull request 3

Pull request 3 merged onto `main` as `71d90b6` while this branch was open. This branch was not started from that pull request. The merge into this branch keeps its org-repo URLs and GPL-3.0-only labels, and keeps the phone menu added here. Screenshot hotlinks on `files.neardws.com` and the footer line “Copyright © 2026 neardws and contributors.” are unchanged from that merge.

## Co-creation front door

Checked 2026-11-23, after the bilingual pages were on `main`. Beastry/ideas has an Idea template and two open issues. GitHub reactions are the only interest signal, and they do not set priority. There is no claim list, no story template, and no assignment form. `help wanted` and `good first issue` are default labels; a search that day found no open issue using either. Official mother-brand beasts are [Beastry/brand `guidelines/04-fable-beasts.md`](https://github.com/Beastry/brand/blob/main/guidelines/04-fable-beasts.md). The community page reads the public API in the browser and links back to GitHub for every write.

## Homepage drawings

Added 2026-11-24 for the approved homepage. These pictures sit beside the three public-beta products on this website only. They do not rename a product, replace an app icon, change a product repository, or grant an organization-wide license.

| File | Scope |
| --- | --- |
| `public/media/stow-squirrel.png` | Approved squirrel illustration: the squirrel leans over an open box. The homepage requests the 220px and 440px WebP files (`d01b53e4`, `125af271`). The Stow page requests display-sized WebP copies of the same PNG. The 1024px PNG stays at `/media/h/stow-squirrel-5020f357.png`. The stable names 301. Only on this website. The app icon stays `public/stow/favicon.svg`. |
| `public/media/mijiabar-swallow.png` | Approved barn-swallow illustration: in flight, dark blue back, rust-red throat, pale belly. Pages request `/media/h/mijiabar-swallow-e2a2c5ca.png` and the 190px WebP under `/media/h/`. It is an illustration beside the copy, not the app icon. |
| `public/media/octoshot-yijiang.png` | 一酱, Octoshot’s existing octopus, placed on the Octoshot card. The app mark is still `public/octoshot/brand/logo.svg`. The character design was not redrawn. |

The book, pink rabbit, blue cat, and yellow bear stay the mother brand in `public/brand/mark.jpg`. They are not these three drawings.

## Refresh on 2026-11-30

Checked against the default branches of Beastry/stow (`website/`, commit `1bccd7e`), Beastry/MijiaBar (`site/` and `docs/`), and Beastry/Octoshot (`website/`).

Stow’s vendored page and pictures were behind. `public/stow/` now follows `website/`: the squirrel app icon, the current screenshots and walkthrough frames, `assets/beastry-mark.jpg` in the official footer, and release notes through v0.1.13. The page copy is the current English site, including “Around your Mac”, the Homebrew line, and “Signed and notarized”. `{{REPO_URL}}` is `https://github.com/Beastry/stow`. Links that the product build would render as local docs point at the matching GitHub files, because this site does not publish those rendered docs. The works rail, the details block, the language link to the Chinese brand home, and the phone menu stay. With the language link the full header row needs about 850px, so the phone menu takes over at 900px and below instead of the upstream 720px. The pack demo also fits 320px phones now: `.report` columns use `minmax(min(260px, 100%), 1fr)`, and below 420px the demo, sentence and report are a little tighter. The same change is on Stow’s `claude/website-narrow-report` branch and is not merged there yet; keep it when re-importing. There is still no Chinese Stow marketing page.

MijiaBar’s shipping icon file `public/mijiabar/assets/icon.png` still matches `docs/assets/icon.png`. The marketing sentences and the `files.neardws.com` image URLs match `docs/index.html` and `docs/zh-CN.html`. The homepage list image matches `files.neardws.com/mijiabar/readme/list-light.webp`. Newer device-form art in the app repo is not on the marketing site, so it was not added here. The product repo has no swallow mascot file.

Octoshot’s `website/public` brand files and screenshots already matched `public/octoshot/`, and the English and Chinese landing pages already contain the current `website/src/i18n/ui.ts` sentences, including GPL-3.0-only and v0.3.3. The English works stage requests a 640px WebP made from the English screenshot, with a 1280px 2x. The Chinese works stage does the same from the Chinese file. The older `hero-web.webp` paths 301 to the product-page size. `public/media/octoshot-yijiang.png` stays; the product site’s mascot art is the existing logo, not a newer drawing. `website/public/appcast.xml` is still the 0.3.2 feed and still points at neardws.com. The copy on this site already points that feed at Beastry, and it was left as-is.

Pinned downloads were still the latest non-draft releases that day: Stow 0.1.13, MijiaBar 0.1.16, Octoshot 0.3.3.

## Stow refresh on 2026-12-22

Beastry/stow v0.1.22 was the latest release (published 2026-12-22 UTC, `Stow-0.1.22.dmg` uploaded), and the cask was at 0.1.22. The version moved from 0.1.13 to 0.1.22 in `src/data/site.ts` and on Stow’s page. MijiaBar 0.1.16 and Octoshot 0.3.3 were still the latest releases that day.

- `public/stow/release-notes/` gained v0.1.14 to v0.1.22, copied unchanged from `website/release-notes/` in Beastry/stow.
- `public/stow/index.html` is Stow’s redesigned page, copied from `website/index.html` at commit `3b98c76` ([Beastry/stow#473](https://github.com/Beastry/stow/pull/473), merged 2026-12-22), plus both corrections from [Beastry/stow#475](https://github.com/Beastry/stow/pull/475): the commas, and the formats table saying Stow creates DMGs for Macs. DMG packing is in the 0.1.2 release notes and in [`PARITY.md` at v0.1.22](https://github.com/Beastry/stow/blob/v0.1.22/PARITY.md) (“Create disk image (DMG)”). It sizes itself to its own column (`container: page` on `main`), so it fits beside the works rail.
- What this site adds to that page: the works rail, the language link, the phone menu (720px and below), the direct DMG link with its refresh script, display-sized pictures, and one block right after the hero, `<section class="beastry-about">`, with the squirrel’s card and the Details list. When re-importing the page, move that block as a whole. Its styles are in `public/brand/product-frame.css`.
- `public/stow/assets/social-card.png` is new, from the same folder. It is the picture shown when the page is shared, and the page asks for it at `https://beastry.app/stow/assets/social-card.png`.
- The new page no longer shows Recents or the longer walkthrough (`tour/install-3`, `install-5`, and `pack-1` to `pack-5`). Those files stay in `public/stow/assets/` because their addresses are already published and `scripts/size-page-images.mjs` reads them.
- The Stow sentences on the works page say what the current Stow page says: browse, search, and preview without extracting, and say who an archive is for so that it opens on their computer.

## Product pages on 2026-12-26

Every product page now has the same ground, type, works rail, top bar, first screen, mascot card, and footer. `public/brand/product-frame.css` holds the shared look, `src/data/product-pages.ts` holds the words, and `node scripts/product-pages.mjs` writes both into the 33 pages. What one imported page needs on top is in its own `beastry.css` (`public/stow/`, `public/mijiabar/`, `public/octoshot/`).

- `public/stow/index.html` is `website/index.html` at Beastry/stow commit `7f40739` (2026-12-26). The version moved from 0.1.22 to 0.1.25, and `public/stow/release-notes/` gained v0.1.23 to v0.1.25, copied unchanged. This replaces the 2026-12-22 copy described above.
- `public/stow/assets/link-preview.png` is new, from the same commit. It is the picture shown when the page is shared. `social-card.png` stays, because its address is already published.
- This site changes the first screen, top bar, and footer of the imported pages, and adds the mascot card with the Details list. The feature sections, pictures, and questions between them are the products’ own.
- The MijiaBar pages said 0.1.15 in one place. They now say 0.1.16, the release in the table above.
- The Traditional Chinese MijiaBar page asked for 18 pictures under `https://files.neardws.com/mijiabar/site/shots/zh-TW/`. All of them answered 404 on 2026-12-26. The page shows the Simplified Chinese ones (`shots/zh-CN/`) until Traditional Chinese pictures are uploaded there.
- `public/octoshot/nav-mobile.css` was removed. No page asks for it now: the shared top bar has the phone menu.
- `public/media/h/newsreader-latin-62981321.woff2` and `public/media/h/outfit-latin-6c18d579.woff2` are the `latin-wght-normal` files of `@fontsource-variable/newsreader` and `@fontsource-variable/outfit`, byte for byte, the same faces the main site uses. Both are under the SIL Open Font License 1.1.
- The eight drawings named `*-560-*.webp` that this adds, from `agentkey-owl` to `stow-squirrel`, are 560px copies of the approved PNGs, made by `scripts/size-page-images.mjs`.

## Stow in step with its repository, 2026-12-29

Stow’s page is made in `website/` in Beastry/stow and public only here. <https://beastry.github.io/stow/> used to show it too, and now leads to <https://beastry.app/stow/> ([Beastry/stow#553](https://github.com/Beastry/stow/pull/553)); the rendered docs stay there. `public/stow/` only moves when someone brings a change over. `node scripts/import-stow.mjs --check` says whether there is something new, and the same command without `--check` merges it into our page. `src/data/stow-source.json` records the commit last brought over.

- That commit is `d567498`. Since `7f40739` the page has one change: Glance opens where it was last left ([0.1.25 release notes](https://github.com/Beastry/stow/releases/tag/v0.1.25)), so the sentence says that and the pointer drawn on its picture is gone.
- The version moved to 0.1.27 (published 2026-12-28 UTC, `Stow-0.1.27.dmg` uploaded), and `public/stow/release-notes/` gained v0.1.26 and v0.1.27, copied unchanged.
- The four pictures in `website/assets/readme/` are for Stow’s README, not its site, so they are not copied.

## Mimbird, 2027-01-02

[Beastry/mimbird](https://github.com/Beastry/mimbird) became public on 2027-01-02. Its facts were read from the README and the code at commit `a6cb039`. There is no release, so there is no download address and no version. It is under the GPL-3.0 since [Beastry/mimbird#16](https://github.com/Beastry/mimbird/pull/16), merged the same day as `547b162`; its `LICENSE` is the same file as this site’s. What has not been tested yet is in [Beastry/mimbird#14](https://github.com/Beastry/mimbird/issues/14).

Unlike the other works in development, Mimbird has its own mark. These files were copied unchanged from that commit to `public/media/h/`, under names that carry their hash:

| File on this site | Source in Beastry/mimbird |
| --- | --- |
| `mimbird-icon-*.svg` | `Website/assets/icon.svg`, the app icon |
| `mimbird-bird-*.svg` | `Website/art/bird.svg`, a Northern Mockingbird (小嘲鸫) whose tail is the text cursor. The page sets it on Mimbird’s yellow, `#F3DC5B`, because the tail cannot be seen on a dark page. |
| `mimbird-{zh,en}-words-{light,dark}-*.webp` | `Website/assets/recorder/<zh-Hans or en>-<light or dark>-04-words.webp` |
| `mimbird-{zh,en}-inserted-{light,dark}-*.webp` | the same, `09-inserted` |
| `mimbird-{zh,en}-sent-{light,dark}-*.webp` | the same, `11-sent` |

`mimbird-icon-32-*.png` is the app icon drawn at 32px for the browser tab. The recorder picture `12-copied-focus-moved` is not used: its example mixes Chinese and English in one sentence, which recognition on the Mac itself cannot do.

## README pictures, 2026-12-27

`docs/readme/apps-{zh,en}-{light,dark}.webp` are captures of the apps on this site’s home page, 1280px wide at 2x, with rounded corners and a thin outline added. They are for the README only and are not published on the site. Retake them when that part of Home changes.

## Mascot preview, 2026-11-30

The homepage squirrel and swallow were painterly animal drawings, then a flat geometric pass. The files in the table below are the approved illustrations that replaced that pass: a squirrel leaning over an open box, and a barn swallow in flight. 一酱, on the Octoshot card and in `public/octoshot/brand/logo.svg`, was not redrawn. 一酱’s drawing and copy were not changed. The mother-brand rabbit, cat, and bear were not used.

An app icon and a mascot are separate files. The icon is a tool symbol, readable at the size of the works rail. The mascot is the animal illustration beside the intro copy. Three app icons were left as they already were: Stow’s `public/stow/favicon.svg`, MijiaBar’s blue house `public/mijiabar/assets/icon.png`, and Octoshot’s 一酱 mark `public/octoshot/brand/logo.svg`.

These files were drawn for beastry.app. They were not copied from, and were not pushed to, any product repository. Personalities and catchphrases below are site copy Neil asked for on this preview. Stow and MijiaBar still have no formal mascot lore in their product repos. clipboard and pdf-reader have no logo and no character file; each repo is a title-only README plus a GitHub description that marks the name as temporary.

| Role | File | What it is | Where it is used |
| --- | --- | --- | --- |
| Mascot | `public/media/stow-squirrel.png` | Squirrel leaning over an open archive box. Preview drawing. | Homepage stage and the Stow card. |
| App icon | `public/stow/favicon.svg` | Existing box-with-squirrel mark. Unchanged. | Stow page, works rail, works stage, favicon. |
| Mascot | `public/media/mijiabar-swallow.png` | Barn swallow in flight. Dark blue back, rust-red throat, cream belly, forked tail. | Homepage stage and the MijiaBar card, beside the copy. |
| App icon | `public/mijiabar/assets/icon.png` | The original blue house. Unchanged bytes. | Favicon, apple-touch icon, and the download. The works rail and page icons use a smaller WebP made from this file. |
| App icon | `public/media/letterbee-icon.png` | Sealed envelope. | `/zh/letterbee/` and `/en/letterbee/` hero, works list, favicon. |
| Mascot | `public/media/letterbee.png` | Bee carrying a letter. | The LetterBee card, beside the copy. |
| App icon | `public/media/agentkey-icon.png` | A key. | `/agentkey/` hero, works list, favicon. |
| Mascot | `public/media/agentkey-owl.png` | Owl with a facial disk and hooked beak, holding a key. | The AgentKey card, beside the copy. |
| App icon | `public/media/splatty-icon.png` | Overlapping splat inside a scan frame. | `/splatty/` hero, works list, favicon. |
| Mascot | `public/media/splatty-chameleon.png` | Chameleon with turreted eyes and a curled tail, gripping a block. | The Splatty card, beside the copy. |
| App icon | `public/media/clipboard-icon.png` | A clipboard. | `/clipboard/` hero and the works list. |
| Mascot | `public/media/clipboard-kangaroo.png` | Kangaroo, upright, tail on the ground, pouch with a scrap. Not a hamster, and not Stow’s squirrel. | The clipboard card, beside the copy. |
| App icon | `public/media/pdf-reader-icon.png` | A document with a folded corner. | `/pdf-reader/` hero and the works list. |
| Mascot | `public/media/pdf-reader-bookworm.png` | Long green caterpillar turning a page. No stripes and no wings, so it is not LetterBee’s bee. | The pdf-reader card, beside the copy. |
| App icon | `public/media/jiyi-icon.png` | A stack of study cards. | `/jiyi-mianbao/` hero and the works list. |
| Mascot | `public/media/jiyi-elephant.png` | Elephant, side ears and a trunk holding a card. Not a parrot, and not the mother-brand rabbit. | The 记忆面包 card, beside the copy. |
| Mascot | `public/media/octoshot-yijiang.png` | 一酱, unchanged. | Homepage stage only. |
| App icon | `public/octoshot/brand/logo.svg` | Existing 一酱 mark. Unchanged. | Octoshot page, works rail, and works stage. |

`public/mijiabar/assets/icon.png` is still the blue house. It is the app icon on this website and in the download. The swallow is an illustration beside the copy.

The mascot and six tool-icon files in the table are the approved PNGs. Pages show display-sized WebP copies made by resizing those PNGs (`scripts/size-page-images.mjs`). The approved PNG bytes stay on disk. The older SVG paths still resolve: `stow-squirrel.svg` and `mijiabar-swallow.svg` 301 to the content-addressed PNGs, and `letterbee.svg`, `letterbee-icon.svg`, `agentkey-owl.svg`, `agentkey-icon.svg`, `splatty-chameleon.svg`, `splatty-icon.svg`, `clipboard-kangaroo.svg`, `clipboard-icon.svg`, `pdf-reader-bookworm.svg`, `pdf-reader-icon.svg`, `jiyi-elephant.svg`, and `jiyi-icon.svg` 301 to the matching PNGs. Those tool-icon and intro-mascot PNGs then 301 to a display-sized WebP. MijiaBar’s `icon.png` does not redirect.

Personality lines used on the cards, in the mascot’s voice:

| Product | Personality | Catchphrase |
| --- | --- | --- |
| Stow | Careful, tidy, slightly fussy. Checks before acting. | 「先看清楚再解。」 / “Peek first. Unpack when you’re sure.” |
| MijiaBar | Brisk, attentive nest-keeper. | 「家里的，点我就行。」 / “Home stuff—tap me.” |
| Octoshot | Unchanged 一酱 copy already on the product pages. | Unchanged. |
| LetterBee | Patient, unhurried, gentle. | 「信会到的，慢慢等。」 / “It’ll arrive. Take the slow way.” |
| AgentKey | Discreet, strict about approval. | 「钥匙在这。先过你这一关。」 / “Keys stay here. You approve first.” |
| Splatty | Curious collector. | 「转一圈，我记住它。」 / “Spin it once—I’ll keep the shape.” |
| clipboard · 袋鼠 | Tidy collector. The pouch holds recent snippets. Temporary name. | 「先存着，用的时候再拿。」 / “Stash it first. Grab it when you need it.” |
| pdf-reader · 书虫 | Calm, precise page-keeper. A long caterpillar, not a bee. Temporary name. | 「文件在这，我帮你翻。」 / “The file’s here. I’ll turn the page.” |
| 记忆面包 · 大象 | Listens, then writes study cards. Site status stays on hold. | 「我听完，写成卡片。」 / “I listened. Here are your cards.” |

Stow still has no full Chinese marketing page. The Stow card includes the Chinese lines next to the English facts. AgentKey, Splatty, clipboard, pdf-reader, and 记忆面包 each have a Chinese page at `/<name>/` and an English one at `/<name>/en/`. LetterBee’s intro is in Chinese at `/zh/letterbee/` and in English at `/en/letterbee/`. `/letterbee/` is the live web app on the custom domain and is not the intro. There is no installer on those pages. AgentKey’s page repeats that the README says the project is not security-audited. clipboard and pdf-reader do not state a license, because those repos have no license file.

## Agent index

Checked 2026-11-23. `AGENTS.md` was on the default branch of [Beastry/stow](https://github.com/Beastry/stow/blob/main/AGENTS.md) and [Beastry/MijiaBar](https://github.com/Beastry/MijiaBar/blob/main/AGENTS.md) only. `CONTRIBUTING.md` was in [Beastry/Splatty](https://github.com/Beastry/Splatty/blob/main/CONTRIBUTING.md) only. Stow also had `CLAUDE.md`, `DEVELOPING.md`, `RELEASING.md`, and `ROADMAP.md` in the repo root. Beastry/ideas had `.github/ISSUE_TEMPLATE/idea.yml`. Octoshot, AgentKey, LetterBee, jiyi-mianbao, and beastry.app had no `AGENTS.md`. The website page `/agents` and `public/llms.txt` link those files. They do not copy open issues or release versions.

On 2026-12-07 this repository added its own [`AGENTS.md`](../AGENTS.md), for this website only. `/agents` and `public/llms.txt` link it next to the product files.

## Derived copies

`scripts/brand-logo.mjs` makes the logo files pages show, from the approved files in `public/brand/`. Added 2026-12-22 (UTC). Nothing is redrawn: the round mark (40px, 80px) and the horizontal lockup (420px, 840px) are cropped to their edge and the cream sheet around them is made transparent; the lockup for dark pages has the same outline with only its charcoal lettering turned cream (the round mark and the coral heart keep their colours); the tab icon (32px, 96px) is `app-icon-1024.png` cropped closer, because the ring of the round mark is too fine at 16px. The share image is `og-1200x630.png` with the cream box behind the logo removed, the logo slightly smaller, and the words moved up so the address sits inside the card. They are published under `/media/h/` with a sha256 prefix, and `src/data/brand-urls.ts` lists them. `/favicon.svg` (an older simplified face, not the approved mark), `/brand/mark-64.webp`, and `/brand/og-1200x630.png` 301 to the new files, and the old files stay on disk. The approved originals are not changed.

`scripts/optimize-images.mjs` makes smaller WebP (and one PNG) copies of files listed above, for faster pages. They are resized or re-encoded only, not redrawn: `public/brand/mark-64.webp`, `mark-440.webp` (from `mark.jpg`), `apple-touch-icon.png` (from `app-icon-1024.png`); the squirrel and swallow WebP files (from those two PNGs); `mijiabar-icon-144.webp` and the other `*-icon-144.webp` files (from the preview icon PNGs); `stow-grid-light-640/1280.webp` (from `public/stow/assets/grid-light.webp`). The originals stay in place.

The squirrel PNG, the 220px and 440px squirrel WebP files, the swallow PNG, and the 190px swallow WebP are published under `public/media/h/` with a sha256 prefix in the name. Pages request those names. The previous `/media/stow-squirrel.png`, `/media/stow-squirrel-220.webp`, `/media/stow-squirrel-440.webp`, `/media/mijiabar-swallow.png`, and `/media/mijiabar-swallow-190.webp` paths 301 to them, and the files remain so the path is not a 404. `/media/*` is cached for a week, which is why replacing bytes at the same URL stayed stale on the custom domain. `/media/h/*` is cached as immutable. The 440px squirrel WebP at the origin was already the approved art, but some POPs still served the older sitting squirrel for `/media/stow-squirrel-440.webp`, so that file is published under its hash too. The 380px swallow WebP stays at `/media/mijiabar-swallow-380.webp` until those bytes change. Re-run `node scripts/optimize-images.mjs` after replacing a source PNG.

`scripts/size-page-images.mjs` makes further WebP copies at the CSS display size (1x and 2x) and publishes new bytes under `/media/h/<name>-<width>-<hash>.webp`. Product pages, intro pages, and the homepage Octoshot stage request those names. The previous URL 301s in the `SIZED REDIRECTS` block of `public/_redirects`, and the old file stays on disk. Locked files are not rewritten: `public/stow/favicon.svg`, `public/mijiabar/assets/icon.png`, and `public/octoshot/brand/logo.svg`.

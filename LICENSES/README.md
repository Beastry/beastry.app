# Licenses

`MIT-upstream-snapshots.txt` is the MIT License notice from the default branches of [Beastry/MijiaBar](https://github.com/Beastry/MijiaBar) and [Beastry/Octoshot](https://github.com/Beastry/Octoshot) as of 2026-11-14. The two upstream files were the same bytes on that date. The notice records that MIT grant for the imported snapshots in `public/mijiabar/` and `public/octoshot/`.

The MijiaBar and Octoshot product pages now link to each repository’s current `LICENSE` and label it GPL-3.0-only. This file does not revoke the MIT grant already given with earlier copies. [Beastry/MijiaBar#111](https://github.com/Beastry/MijiaBar/pull/111) is merged. [Beastry/Octoshot#129](https://github.com/Beastry/Octoshot/pull/129) merged on 2026-11-14.

First-party material in this website repository is `GPL-3.0-only`, to the extent the copyright is held by Beastry. The grant, the trademark explanation, and the list of what keeps its existing license are below, in [Chinese](#网站的许可证) and [English](#the-same-grant-in-english). The root [`LICENSE`](../LICENSE) is the unmodified GNU GPL version 3.

`OFL-1.1-newsreader.txt` and `OFL-1.1-outfit.txt` are the SIL Open Font License notices that come with the two fonts. They cover `public/media/h/newsreader-latin-62981321.woff2` and `public/media/h/outfit-latin-6c18d579.woff2`.

## 网站的许可证

网站内容 © Beastry。版权声明保持这一行，此处不另立版权人。

本仓库的第一方材料，在 Beastry 持有其版权的范围内，以 **GNU GPL 第 3 版、且仅第 3 版** 提供（SPDX：`GPL-3.0-only`）。范围包括为本站编写的源码（`src/`、样式与站点配置）、为本站编写的原创文档与页面文案，以及 Beastry 持有版权的原创素材和其他原创媒体，包括 `public/favicon.svg`、站点源码中的图形，以及 `public/brand/` 下的母品牌文件。母品牌文件的另一份在 [Beastry/brand](https://github.com/Beastry/brand)；该仓库没有 `LICENSE`。这里的授权覆盖 Beastry 对本仓库中这些副本所持有的版权，并保持 brand 仓库原样。

根目录 [`LICENSE`](../LICENSE) 是自由软件基金会发布的 GNU GPL 第 3 版全文，与 <https://www.gnu.org/licenses/gpl-3.0.txt> 字节相同，未作修改。该文件附录 “How to Apply These Terms” 中的示例通知含有 “or (at your option) any later version”。示例保持原文。本仓库的授权是仅第 3 版。

GNU GPL 许可的是版权。Beastry 这一名称、各产品名称和标志上的商标权仍归其权利人；GPL 不转移商标权。用这些名称指称项目是普通指称。这段说明不附加新的版权限制。

下列材料继续适用它们已经带有的许可证：

- 中文界面使用访问者系统里的无衬线字体（Apple 上是苹方，Windows 上是微软雅黑，系统已安装时用思源黑体 / Noto Sans CJK）。本仓库不再附带只覆盖部分汉字的 Noto 子集。英文界面使用 npm 包里的 Newsreader 与 Outfit；产品页用的是同一份字体文件的副本，放在 `public/media/h/`。两款字体都按 SIL Open Font License 1.1 提供，许可证全文在 [`LICENSES/`](.)。
- npm 包 `@fontsource-variable/newsreader` 与 `@fontsource-variable/outfit`：随包提供的 SIL Open Font License 1.1。`package-lock.json` 里这两个包以及其余第三方包的许可证字段保持原样。本包自己的 `license` 字段为 `GPL-3.0-only`。
- [`public/stow/`](../public/stow/)：导入的 Stow 站点。页面写的是 GPL-3.0，并写明 7-Zip 引擎为 LGPL。这与 2026-11-14 的 [Beastry/stow](https://github.com/Beastry/stow) `main` 一致：README 给出 GNU General Public License v3.0。`any later version` 出现在 GPL 文本自己的第 14 节和附录示例里；Stow 的 README 没有另外写上 “or any later version”。Stow 没有开放中的许可证迁移 pull request。本站对页面的改动记在 [`docs/asset-sources.md`](../docs/asset-sources.md)。
- [`public/mijiabar/`](../public/mijiabar/)：导入的 MijiaBar 站点。页脚仍写 “Copyright © 2026 neardws and contributors.” 产品页上的仓库链接现为 [Beastry/MijiaBar](https://github.com/Beastry/MijiaBar)，许可证标签为 GPL-3.0-only，指向当前 `LICENSE`。2026-11-14 记录下来的 MIT 许可通知仍在 [`MIT-upstream-snapshots.txt`](MIT-upstream-snapshots.txt)；更早随 MIT 发布的副本没有在这里被改写成撤销。[Pull request #111](https://github.com/Beastry/MijiaBar/pull/111) 已合并。`public/mijiabar/assets/README.md` 所写的设备图与截图放在本仓库之外。
- [`public/octoshot/`](../public/octoshot/)：导入的 Octoshot 站点。中英文首页的现行许可证标签是 GPL-3.0-only，链到 [Beastry/Octoshot `LICENSE`](https://github.com/Beastry/Octoshot/blob/main/LICENSE)。[Pull request #129](https://github.com/Beastry/Octoshot/pull/129) 已于 2026-11-14 合并，当前 `LICENSE` 是 GNU GPL 第 3 版。2026-11-14 记录下来的 MIT 许可通知仍在 [`MIT-upstream-snapshots.txt`](MIT-upstream-snapshots.txt)，没有被改写成撤销。

[`MIT-upstream-snapshots.txt`](MIT-upstream-snapshots.txt) 是 2026-11-14 记录下来的 MijiaBar 与 Octoshot `main` MIT 许可通知。它随这两份保留的镜像提供，记录的是这两份上游作品当时已经给出的 MIT 授权。MijiaBar 产品页现在链到当前的 GPL-3.0-only `LICENSE`；这份 MIT 通知不因此撤销。本站第一方树此前没有根目录 `LICENSE`，也没有 MIT 授权文本。

贡献者保留自己贡献上的版权。

## The same grant in English


Site content © Beastry. That copyright line stays; this change names no further copyright owner.

First-party material in this repository is offered under the GNU General Public License, version 3 only (SPDX: `GPL-3.0-only`), to the extent Beastry holds the copyright. The grant covers source written for this site (`src/`, styles, and site configuration), original documentation and page copy written for this site, and original assets and other original media whose copyright Beastry holds, including `public/favicon.svg`, drawings in the site source, and the mother-brand files under `public/brand/`. Those brand files also live in [Beastry/brand](https://github.com/Beastry/brand), which has no `LICENSE` file. The grant here covers Beastry’s copyright in the copies in this repository and leaves the brand repository unchanged.

[`LICENSE`](../LICENSE) is the unmodified GNU GPL version 3 from <https://www.gnu.org/licenses/gpl-3.0.txt>. The sample notice in that file’s “How to Apply These Terms” appendix contains the words “or (at your option) any later version.” The sample is unmodified. This repository’s grant is version 3 only.

The GNU GPL licenses copyright. Trademark rights in the name Beastry, in product names, and in the logos remain with their holders; the GPL does not convey those trademark rights. Using the names to identify the projects is ordinary reference. This paragraph adds no further copyright term.

The following material keeps the license it already carries:

- Chinese UI text uses the visitor’s system sans (PingFang on Apple, Microsoft YaHei on Windows, Source Han Sans / Noto Sans CJK when the system already has one). This repository no longer ships the partial Noto subsets. English uses Newsreader and Outfit from their npm packages; the product pages use copies of the same font files in `public/media/h/`. Both fonts are under the SIL Open Font License 1.1, with the full text in [`LICENSES/`](.).
- The npm packages `@fontsource-variable/newsreader` and `@fontsource-variable/outfit` remain under the SIL Open Font License 1.1 shipped with those packages. Third-party `license` entries in `package-lock.json` are unchanged. This package’s own `license` field is `GPL-3.0-only`.
- [`public/stow/`](../public/stow/) is the imported Stow site. Its pages say GPL-3.0 and that the 7-Zip engine is LGPL. That matches [Beastry/stow](https://github.com/Beastry/stow) `main` on 2026-11-14: the README offers the GNU General Public License v3.0. The words “any later version” appear in the GPL text itself (section 14 and the appendix sample). Stow’s README does not add that option. Stow has no open license-migration pull request. What this site changes in the page is listed in [`docs/asset-sources.md`](../docs/asset-sources.md).
- [`public/mijiabar/`](../public/mijiabar/) is the imported MijiaBar site. The footer still says “Copyright © 2026 neardws and contributors.” Repository links on the product pages now go to [Beastry/MijiaBar](https://github.com/Beastry/MijiaBar), and the license label is GPL-3.0-only, pointing at the current `LICENSE`. The MIT notice recorded on 2026-11-14 remains in [`MIT-upstream-snapshots.txt`](MIT-upstream-snapshots.txt). Copies already received under MIT are not rewritten here as if that grant were revoked. [Pull request #111](https://github.com/Beastry/MijiaBar/pull/111) is merged. The device art and screenshots described in `public/mijiabar/assets/README.md` live outside this repository.
- [`public/octoshot/`](../public/octoshot/) is the imported Octoshot site. The English and Chinese landing pages now label the current license GPL-3.0-only and link to [Beastry/Octoshot `LICENSE`](https://github.com/Beastry/Octoshot/blob/main/LICENSE). [Pull request #129](https://github.com/Beastry/Octoshot/pull/129) merged on 2026-11-14; the current `LICENSE` is GNU GPL version 3. The MIT notice recorded on 2026-11-14 remains in [`MIT-upstream-snapshots.txt`](MIT-upstream-snapshots.txt) and is not rewritten as a revocation.

[`MIT-upstream-snapshots.txt`](MIT-upstream-snapshots.txt) is the MIT permission notice recorded from MijiaBar `main` and Octoshot `main` on 2026-11-14. It travels with those retained snapshots and records the MIT grant those upstream works had already given. The MijiaBar product pages now link to the current GPL-3.0-only `LICENSE`. That notice does not revoke the earlier MIT grant. The first-party tree of this site had no root `LICENSE` and no MIT grant text before this change.

Contributors keep the copyright in their own contributions.

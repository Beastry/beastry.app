/**
 * The mother site is published twice: /zh/… and /en/….
 *
 * Pages are still authored bilingually, side by side, as paired
 * `<span lang="zh-Hans">…</span><span lang="en">…</span>` blocks. At render time
 * `src/middleware.ts` removes the language that does not belong to the URL, so each
 * published page only carries one language. Elements marked `data-keep-lang` are kept
 * on both sites (for example the “EN” link in the language switch).
 */
export const langs = ['zh', 'en'] as const;
export type Lang = (typeof langs)[number];

export const defaultLang: Lang = 'zh';

/** BCP 47 tag used in `lang` attributes. Matches the authored spans. */
export const htmlLang: Record<Lang, string> = { zh: 'zh-Hans', en: 'en' };

/** `og:locale` values. */
export const ogLocale: Record<Lang, string> = { zh: 'zh_CN', en: 'en_US' };

/** Storage key shared by the language switch and the root redirect. */
export const langStorageKey = 'beastry-lang';

export function isLang(value: unknown): value is Lang {
  return value === 'zh' || value === 'en';
}

/** For `getStaticPaths()` in `src/pages/[lang]/`. */
export function langPaths() {
  return langs.map((lang) => ({ params: { lang } }));
}

/** Language of the page being rendered. Pages outside `[lang]` (404) fall back to Chinese. */
export function langOf(params: Record<string, string | undefined>): Lang {
  return isLang(params.lang) ? params.lang : defaultLang;
}

/**
 * Prefix a mother-site path with the language.
 * `localize('en', '/projects')` → `/en/projects`, `localize('zh', '/#downloads')` → `/zh#downloads`.
 */
export function localize(lang: Lang, path: string): string {
  const [pathname, hash] = path.split('#');
  const clean = pathname === '/' || pathname === '' ? '' : pathname.replace(/\/$/, '');
  return `/${lang}${clean}${hash ? `#${hash}` : ''}`;
}

/** Strip the language prefix (and a built `.html`) from a pathname: `/en/projects.html` → `/projects`, `/zh` → `/`. */
export function unlocalize(pathname: string): string {
  const rest = pathname
    .replace(/(\/index)?\.html$/, '')
    .replace(/^\/(zh|en)(?=\/|$)/, '')
    .replace(/\/$/, '');
  return rest || '/';
}

/** Language named by a URL path, if any: `/en`, `/en/help`, and the built `/en.html`. */
export function langOfPath(pathname: string): Lang | undefined {
  const match = pathname.match(/^\/(zh|en)(?:\/|\.html$|$)/);
  return match ? (match[1] as Lang) : undefined;
}

/** Pick the right string for the page. */
export function pick(lang: Lang, zh: string, en: string): string {
  return lang === 'en' ? en : zh;
}

import { defaultLang, isLang, langOfPath, langStorageKey, type Lang } from '../i18n.ts';

/**
 * Unprefixed mother-site paths that still need a language.
 * Already-localized `/zh` and `/en` URLs are not in this list.
 * Product sites (`/stow`, `/mijiabar`, `/octoshot`) and `/llms.txt` are not either.
 */
export const legacyPaths = ['/projects', '/help', '/community', '/about', '/agents'] as const;

/** Paths the Pages Function is allowed to see. Trailing slashes are included. */
export function negotiatedRoutes(): string[] {
  return ['/', ...legacyPaths.flatMap((path) => [path, `${path}/`])];
}

/**
 * `Accept-Language` tag → site language.
 * `zh-CN`, `zh-Hans`, and `zh` all map to `/zh` (the site has one Chinese edition).
 * `en` and `en-US` map to `/en`. Anything else is not a usable preference.
 */
function langFromTag(tag: string): Lang | null {
  const primary = tag.toLowerCase().split('-')[0];
  if (primary === 'zh' || primary === 'en') return primary;
  return null;
}

/** Highest-q supported language in the header, or null when none is usable. */
export function langFromAcceptLanguage(header: string | null | undefined): Lang | null {
  if (!header) return null;
  const ranked: Array<{ lang: Lang; q: number; index: number }> = [];
  header.split(',').forEach((part, index) => {
    const [rawTag, ...params] = part.trim().split(';');
    const tag = rawTag.trim();
    if (!tag || tag === '*') return;
    let q = 1;
    for (const param of params) {
      const match = /^q\s*=\s*([0-9.]+)$/i.exec(param.trim());
      if (!match) continue;
      const value = Number(match[1]);
      if (Number.isFinite(value)) q = value;
    }
    if (!(q > 0)) return;
    const lang = langFromTag(tag);
    if (!lang) return;
    ranked.push({ lang, q, index });
  });
  ranked.sort((a, b) => b.q - a.q || a.index - b.index);
  return ranked[0]?.lang ?? null;
}

/** Language stored by the 中文 / EN switch, if the cookie is exactly `zh` or `en`. */
export function langFromCookie(header: string | null | undefined): Lang | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const name = part.slice(0, eq).trim();
    if (name !== langStorageKey) continue;
    const value = part.slice(eq + 1).trim();
    if (isLang(value)) return value;
  }
  return null;
}

/**
 * The switch wins, then the request header, then Chinese (`defaultLang`).
 * `localStorage` is not available here; the switch also writes the cookie.
 */
export function preferredLang(cookie: string | null | undefined, acceptLanguage: string | null | undefined): Lang {
  return langFromCookie(cookie) ?? langFromAcceptLanguage(acceptLanguage) ?? defaultLang;
}

/**
 * Path to negotiate, without a trailing slash.
 * Returns null for localized URLs, product sites, files, and unknown paths.
 */
export function negotiablePath(pathname: string): string | null {
  if (langOfPath(pathname)) return null;
  const bare = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  if (bare === '/') return '/';
  if ((legacyPaths as readonly string[]).includes(bare)) return bare;
  return null;
}

/** `/community?ref=test` + `en` → `/en/community?ref=test`. Null when this request should be served as-is. */
export function negotiateLocation(url: URL, cookie: string | null | undefined, acceptLanguage: string | null | undefined): string | null {
  const path = negotiablePath(url.pathname);
  if (!path) return null;
  const lang = preferredLang(cookie, acceptLanguage);
  const target = path === '/' ? `/${lang}` : `/${lang}${path}`;
  return `${target}${url.search}`;
}

export const redirectStatus = 302;

/**
 * Temporary language redirect.
 * `private, no-store` is required: Cloudflare's cache does not vary on
 * `Accept-Language`, so `Vary` alone could hand a Chinese redirect to an English client.
 */
export function languageRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  const location = negotiateLocation(url, request.headers.get('cookie'), request.headers.get('accept-language'));
  if (!location) return null;
  return new Response(null, {
    status: redirectStatus,
    headers: {
      Location: location,
      Vary: 'Accept-Language, Cookie',
      'Cache-Control': 'private, no-store',
      'CDN-Cache-Control': 'no-store',
    },
  });
}

import { matchRelease, releaseRepos, type ReleasePattern } from './releases.ts';

export const downloadSlugs = ['stow', 'mijiabar', 'octoshot'] as const satisfies readonly ReleasePattern[];

export type DownloadSlug = (typeof downloadSlugs)[number];

/** How long a resolved installer redirect may be cached. A newer release waits out this window. */
export const downloadCacheSeconds = 300;

export const githubReleaseHeaders = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'beastry.app',
  'X-GitHub-Api-Version': '2022-11-28',
} as const;

export function isDownloadSlug(value: string): value is DownloadSlug {
  return (downloadSlugs as readonly string[]).includes(value);
}

/** Paths that must invoke the Pages Function. A trailing slash is the same address. */
export function downloadRoutes(): string[] {
  return downloadSlugs.flatMap((slug) => [`/download/${slug}`, `/download/${slug}/`]);
}

export function latestReleaseApi(repo: string): string {
  return `https://api.github.com/repos/${repo}/releases/latest`;
}

export function latestReleasePage(slug: DownloadSlug): string {
  return `https://github.com/${releaseRepos[slug]}/releases/latest`;
}

function isAssetUrl(slug: DownloadSlug, url: string): boolean {
  try {
    const parsed = new URL(url);
    const prefix = `/${releaseRepos[slug]}/releases/download/`;
    return parsed.protocol === 'https:' && parsed.hostname === 'github.com' && parsed.pathname.startsWith(prefix);
  } catch {
    return false;
  }
}

/** The DMG URL for this release, or null when the release cannot be offered. */
export function matchedDownloadUrl(slug: string, release: unknown): string | null {
  if (!isDownloadSlug(slug)) return null;
  const matched = matchRelease(release, slug);
  return matched && isAssetUrl(slug, matched.url) ? matched.url : null;
}

/**
 * Where a stable download address sends the visitor.
 * A known product never 404s. A missing or unusable release goes to that repo's latest-release page.
 */
export function downloadRedirect(slug: string, release: unknown): Response {
  if (!isDownloadSlug(slug)) {
    return new Response('Not found', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        'CDN-Cache-Control': 'no-store',
      },
    });
  }

  const asset = matchedDownloadUrl(slug, release);
  const cache = asset ? `public, max-age=${downloadCacheSeconds}` : 'no-store';
  return new Response(null, {
    status: 302,
    headers: {
      Location: asset ?? latestReleasePage(slug),
      'Cache-Control': cache,
      'CDN-Cache-Control': cache,
    },
  });
}

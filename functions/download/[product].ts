import {
  downloadCacheSeconds,
  downloadRedirect,
  githubReleaseHeaders,
  isDownloadSlug,
  latestReleaseApi,
  matchedDownloadUrl,
} from '../../src/lib/download.ts';
import { releaseRepos } from '../../src/lib/releases.ts';

/**
 * Stable installer addresses: /download/stow, /download/mijiabar, /download/octoshot.
 * The latest non-draft, non-prerelease DMG is a 302. If GitHub cannot be read, or the
 * release has no matching installer, the 302 goes to that repo's releases/latest page.
 * Included from public/_routes.json. No GitHub token is required.
 */
interface DownloadContext {
  request: Request;
  params: { product?: string };
}

interface EdgeCache {
  match(request: Request): Promise<Response | undefined>;
  put(request: Request, response: Response): Promise<void>;
}

function edgeCache(): EdgeCache | null {
  const storage = (globalThis as { caches?: { default?: EdgeCache } }).caches;
  return storage?.default ?? null;
}

async function cachedRelease(repo: string): Promise<unknown> {
  const cache = edgeCache();
  if (!cache) return null;
  try {
    const hit = await cache.match(new Request(latestReleaseApi(repo), { method: 'GET' }));
    if (!hit) return null;
    return await hit.json();
  } catch {
    return null;
  }
}

async function storeRelease(repo: string, body: unknown): Promise<void> {
  const cache = edgeCache();
  if (!cache) return;
  try {
    await cache.put(
      new Request(latestReleaseApi(repo), { method: 'GET' }),
      new Response(JSON.stringify(body), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': `public, max-age=${downloadCacheSeconds}`,
        },
      }),
    );
  } catch {
    /* The redirect still works without the edge cache. */
  }
}

/** Two tries. A cache error must not skip the fetch, and a body we cannot use is not stored. */
async function readRelease(repo: string, slug: string): Promise<unknown> {
  const cached = await cachedRelease(repo);
  if (matchedDownloadUrl(slug, cached)) return cached;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(latestReleaseApi(repo), {
        headers: githubReleaseHeaders,
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) continue;
      const body: unknown = await response.json();
      if (!matchedDownloadUrl(slug, body)) continue;
      await storeRelease(repo, body);
      return body;
    } catch {
      /* Try once more. The caller falls back to the release page if both tries fail. */
    }
  }
  return null;
}

export async function onRequest(context: DownloadContext): Promise<Response> {
  const current = new URL(context.request.url);
  if (current.pathname.length > 1 && current.pathname.endsWith('/')) {
    current.pathname = current.pathname.replace(/\/+$/, '');
    return new Response(null, {
      status: 301,
      headers: {
        Location: current.toString(),
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }

  const slug = context.params.product ?? '';
  if (!isDownloadSlug(slug)) return downloadRedirect(slug, null);
  return downloadRedirect(slug, await readRelease(releaseRepos[slug], slug));
}

import {
  downloadCacheSeconds,
  downloadRedirect,
  githubReleaseHeaders,
  isDownloadSlug,
  latestReleaseApi,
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

async function readRelease(repo: string): Promise<unknown> {
  const api = latestReleaseApi(repo);
  const key = new Request(api, { method: 'GET' });
  const cache = edgeCache();
  try {
    if (cache) {
      const hit = await cache.match(key);
      if (hit) {
        try {
          return await hit.json();
        } catch {
          /* The stored body was unusable. Read GitHub again. */
        }
      }
    }

    const response = await fetch(api, {
      headers: githubReleaseHeaders,
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    const body: unknown = await response.json();
    if (body === null || typeof body !== 'object') return null;
    if (cache) {
      const stored = new Response(JSON.stringify(body), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': `public, max-age=${downloadCacheSeconds}`,
        },
      });
      try {
        await cache.put(key, stored);
      } catch {
        /* The redirect still works without the edge cache. */
      }
    }
    return body;
  } catch {
    return null;
  }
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
  return downloadRedirect(slug, await readRelease(releaseRepos[slug]));
}

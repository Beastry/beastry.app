import {
  downloadCacheSeconds,
  downloadRedirect,
  githubReleaseHeaders,
  isDownloadSlug,
  latestReleaseApi,
  latestReleasePage,
  matchedDownloadUrl,
  releaseFromLatestLink,
  rememberedSeconds,
  type DownloadSlug,
} from '../../src/lib/download.ts';
import { releaseRepos } from '../../src/lib/releases.ts';

/**
 * Stable installer addresses: /download/stow, /download/mijiabar, /download/octoshot.
 * The latest non-draft, non-prerelease DMG is a 302. Without a token GitHub's API answers
 * 60 times an hour for each address, and Cloudflare's addresses are shared, so it can refuse.
 * Then the releases/latest link on github.com says which version is newest, and after that
 * the last installer we found is used. Only when all of that fails does the 302 go to the
 * repo's releases/latest page. X-Release-From says which way an answer was found.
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

interface Found {
  release: unknown;
  from: 'cache' | 'api' | 'link' | 'remembered' | 'nowhere';
}

const timeout = 5000;

function edgeCache(): EdgeCache | null {
  const storage = (globalThis as { caches?: { default?: EdgeCache } }).caches;
  return storage?.default ?? null;
}

const freshKey = (slug: DownloadSlug) => latestReleaseApi(releaseRepos[slug]);
const rememberedKey = (slug: DownloadSlug) => `${latestReleaseApi(releaseRepos[slug])}?remembered`;

async function readCache(key: string): Promise<unknown> {
  try {
    const hit = await edgeCache()?.match(new Request(key));
    return hit ? await hit.json() : null;
  } catch {
    return null;
  }
}

async function writeCache(key: string, body: unknown, seconds: number): Promise<void> {
  try {
    await edgeCache()?.put(
      new Request(key),
      new Response(JSON.stringify(body), {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${seconds}` },
      }),
    );
  } catch {
    /* The redirect still works without the edge cache. */
  }
}

async function askApi(slug: DownloadSlug): Promise<unknown> {
  try {
    const response = await fetch(latestReleaseApi(releaseRepos[slug]), {
      headers: githubReleaseHeaders,
      signal: AbortSignal.timeout(timeout),
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

/** The way in without the API's limit: where releases/latest leads, if that release has its installer. */
async function followLatestLink(slug: DownloadSlug): Promise<unknown> {
  const look = (url: string) =>
    fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      headers: { 'User-Agent': githubReleaseHeaders['User-Agent'] },
      signal: AbortSignal.timeout(timeout),
    });
  try {
    const latest = await look(latestReleasePage(slug));
    const release = releaseFromLatestLink(slug, latest.headers.get('location'));
    const url = matchedDownloadUrl(slug, release);
    if (!url) return null;
    const installer = await look(url);
    return installer.status >= 200 && installer.status < 400 ? release : null;
  } catch {
    return null;
  }
}

/** A release we cannot use is never stored, and never hides the next way of finding one. */
async function findRelease(slug: DownloadSlug): Promise<Found> {
  const cached = await readCache(freshKey(slug));
  if (matchedDownloadUrl(slug, cached)) return { release: cached, from: 'cache' };

  for (const [from, ask] of [['api', askApi], ['link', followLatestLink]] as const) {
    const release = await ask(slug);
    if (!matchedDownloadUrl(slug, release)) continue;
    await Promise.all([
      writeCache(freshKey(slug), release, downloadCacheSeconds),
      writeCache(rememberedKey(slug), release, rememberedSeconds),
    ]);
    return { release, from };
  }

  const remembered = await readCache(rememberedKey(slug));
  if (matchedDownloadUrl(slug, remembered)) return { release: remembered, from: 'remembered' };
  return { release: null, from: 'nowhere' };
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
  const { release, from } = await findRelease(slug);
  const response = downloadRedirect(slug, release);
  response.headers.set('X-Release-From', from);
  return response;
}

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { downloadRedirect, downloadRoutes, latestReleasePage, releaseFromLatestLink } from '../src/lib/download.ts';
import { onRequest } from '../functions/download/[product].ts';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

function asset(name, url) {
  return { name, state: 'uploaded', browser_download_url: url };
}

function release(pattern, tag, name) {
  const repo = {
    stow: 'Beastry/stow',
    mijiabar: 'Beastry/MijiaBar',
    octoshot: 'Beastry/Octoshot',
  }[pattern];
  const url = `https://github.com/${repo}/releases/download/${tag}/${name}`;
  return {
    tag_name: tag,
    draft: false,
    prerelease: false,
    published_at: '2026-12-16T00:00:00Z',
    assets: [asset('appcast.xml', url.replace(name, 'appcast.xml')), asset(name, url)],
    url,
  };
}

test('a resolved installer is a short-lived 302 to that dmg', () => {
  const stow = release('stow', 'v0.1.17', 'Stow-0.1.17.dmg');
  const response = downloadRedirect('stow', stow);
  assert.equal(response.status, 302);
  assert.equal(response.headers.get('location'), stow.url);
  assert.equal(response.headers.get('cache-control'), 'public, max-age=300');
  assert.equal(response.headers.get('cdn-cache-control'), 'public, max-age=300');

  const mijia = release('mijiabar', 'v0.1.16', 'MijiaBar-0.1.16.dmg');
  assert.equal(downloadRedirect('mijiabar', mijia).headers.get('location'), mijia.url);

  const octo = release('octoshot', 'v0.3.3', 'Octoshot-v0.3.3-macOS.dmg');
  assert.equal(downloadRedirect('octoshot', octo).headers.get('location'), octo.url);
});

test('a known product falls back to the latest-release page instead of 404', () => {
  for (const slug of ['stow', 'mijiabar', 'octoshot']) {
    for (const releaseBody of [null, { message: 'rate limit' }, { tag_name: 'v0.1.17', draft: true, assets: [] }]) {
      const response = downloadRedirect(slug, releaseBody);
      assert.equal(response.status, 302, slug);
      assert.equal(response.headers.get('location'), latestReleasePage(slug), slug);
      assert.equal(response.headers.get('cache-control'), 'no-store', slug);
      assert.equal(response.headers.get('cdn-cache-control'), 'no-store', slug);
    }
  }
  const foreign = release('stow', 'v0.1.17', 'Stow-0.1.17.dmg');
  foreign.assets[1].browser_download_url = 'https://evil.example/Stow-0.1.17.dmg';
  const rejected = downloadRedirect('stow', foreign);
  assert.equal(rejected.status, 302);
  assert.equal(rejected.headers.get('location'), latestReleasePage('stow'));
});

test('an unknown download name is a 404', () => {
  const response = downloadRedirect('letterbee', null);
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('location'), null);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('the function redirects a trailing slash before asking GitHub', async () => {
  let called = false;
  const previous = globalThis.fetch;
  globalThis.fetch = async () => {
    called = true;
    throw new Error('GitHub should not be called');
  };
  try {
    const response = await onRequest({
      request: new Request('https://preview.example/download/stow/?utm=1'),
      params: { product: 'stow' },
    });
    assert.equal(called, false);
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), 'https://preview.example/download/stow?utm=1');
  } finally {
    globalThis.fetch = previous;
  }
});

test('the function follows GitHub once and then uses the edge cache', async () => {
  const body = release('stow', 'v0.1.17', 'Stow-0.1.17.dmg');
  const store = new Map();
  const previousFetch = globalThis.fetch;
  const previousCaches = globalThis.caches;
  let calls = 0;
  globalThis.fetch = async (url, init) => {
    calls += 1;
    assert.equal(url, 'https://api.github.com/repos/Beastry/stow/releases/latest');
    assert.equal(init.headers.Accept, 'application/vnd.github+json');
    assert.equal(init.headers['User-Agent'], 'beastry.app');
    return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  globalThis.caches = {
    default: {
      async match(request) {
        const hit = store.get(request.url);
        return hit ? new Response(hit) : undefined;
      },
      async put(request, response) {
        store.set(request.url, await response.text());
      },
    },
  };
  try {
    const first = await onRequest({
      request: new Request('https://beastry.app/download/stow'),
      params: { product: 'stow' },
    });
    const second = await onRequest({
      request: new Request('https://beastry.app/download/stow'),
      params: { product: 'stow' },
    });
    assert.equal(calls, 1);
    assert.equal(first.status, 302);
    assert.equal(first.headers.get('location'), body.url);
    assert.equal(second.headers.get('location'), body.url);
  } finally {
    globalThis.fetch = previousFetch;
    globalThis.caches = previousCaches;
  }
});

const repos = { stow: 'Beastry/stow', mijiabar: 'Beastry/MijiaBar', octoshot: 'Beastry/Octoshot' };
const names = {
  stow: ['v0.1.17', 'Stow-0.1.17.dmg'],
  mijiabar: ['v0.1.16', 'MijiaBar-0.1.16.dmg'],
  octoshot: ['v0.3.3', 'Octoshot-v0.3.3-macOS.dmg'],
};

/** Runs `body` with a pretend GitHub and edge cache. `answer` gets each address asked for. */
async function withGitHub(answer, body) {
  const previousFetch = globalThis.fetch;
  const previousCaches = globalThis.caches;
  const store = new Map();
  const asked = [];
  globalThis.fetch = async (url, init) => {
    asked.push(url);
    return answer(url, init);
  };
  globalThis.caches = {
    default: {
      async match(request) {
        return store.has(request.url) ? new Response(store.get(request.url).body) : undefined;
      },
      async put(request, response) {
        store.set(request.url, { body: await response.text(), control: response.headers.get('cache-control') });
      },
    },
  };
  const get = (slug) =>
    onRequest({ request: new Request(`https://beastry.app/download/${slug}`), params: { product: slug } });
  try {
    await body({ get, store, asked });
  } finally {
    globalThis.fetch = previousFetch;
    globalThis.caches = previousCaches;
  }
}

const refused = () => new Response('rate limit', { status: 403 });
const leadsTo = (location) => new Response(null, { status: 302, headers: { location } });

/** GitHub with its API refusing, and `releases/latest` leading to `tag`. */
function linkOnly(slug, tag, installerStatus = 302) {
  return (url, init) => {
    if (url.startsWith('https://api.github.com/')) return refused();
    assert.equal(init.method, 'HEAD');
    assert.equal(init.redirect, 'manual');
    if (url.endsWith('/releases/latest')) return leadsTo(`https://github.com/${repos[slug]}/releases/tag/${tag}`);
    return new Response(null, { status: installerStatus });
  };
}

test('when the API refuses, the latest-release link still finds the installer', async () => {
  for (const [slug, [tag, name]] of Object.entries(names)) {
    await withGitHub(linkOnly(slug, tag), async ({ get, asked }) => {
      const installer = `https://github.com/${repos[slug]}/releases/download/${tag}/${name}`;
      const first = await get(slug);
      assert.equal(first.status, 302, slug);
      assert.equal(first.headers.get('location'), installer, slug);
      assert.equal(first.headers.get('cache-control'), 'public, max-age=300', slug);
      assert.equal(first.headers.get('x-release-from'), 'link', slug);
      assert.deepEqual(asked, [
        `https://api.github.com/repos/${repos[slug]}/releases/latest`,
        `https://github.com/${repos[slug]}/releases/latest`,
        installer,
      ]);
      const second = await get(slug);
      assert.equal(second.headers.get('location'), installer, slug);
      assert.equal(second.headers.get('x-release-from'), 'cache', slug);
      assert.equal(asked.length, 3, slug);
    });
  }
});

test('the link is only believed when it names a release of that product with its installer', async () => {
  await withGitHub(linkOnly('stow', 'v0.1.17', 404), async ({ get, store }) => {
    assert.equal((await get('stow')).headers.get('location'), latestReleasePage('stow'));
    assert.equal(store.size, 0);
  });
  assert.equal(releaseFromLatestLink('stow', null), null);
  for (const location of [
    'https://github.com/Beastry/stow/releases',
    'https://github.com/Beastry/stow/releases/tag/nightly',
    'https://github.com/Beastry/stow/releases/tag/v0.1.17/../../../evil',
    'https://github.com/Beastry/MijiaBar/releases/tag/v0.1.16',
    'https://evil.example/Beastry/stow/releases/tag/v0.1.17',
  ]) {
    assert.equal(releaseFromLatestLink('stow', location), null, location);
  }
});

test('the last installer is remembered for when GitHub does not answer at all', async () => {
  const body = release('stow', 'v0.1.17', 'Stow-0.1.17.dmg');
  let down = false;
  const answer = () => {
    if (down) throw new Error('GitHub is down');
    return new Response(JSON.stringify(body), { status: 200 });
  };
  await withGitHub(answer, async ({ get, store }) => {
    assert.equal((await get('stow')).headers.get('x-release-from'), 'api');
    const fresh = 'https://api.github.com/repos/Beastry/stow/releases/latest';
    assert.equal(store.get(fresh).control, 'public, max-age=300');
    assert.equal(store.get(`${fresh}?remembered`).control, 'public, max-age=604800');

    down = true;
    store.delete(fresh);
    const response = await get('stow');
    assert.equal(response.headers.get('location'), body.url);
    assert.equal(response.headers.get('x-release-from'), 'remembered');
    assert.equal(store.has(fresh), false);
    assert.equal((await get('mijiabar')).headers.get('location'), latestReleasePage('mijiabar'));
  });
});

test('a release that has no installer yet does not hide the last one', async () => {
  const old = release('stow', 'v0.1.17', 'Stow-0.1.17.dmg');
  let published = old;
  const answer = (url) => {
    if (url.startsWith('https://api.github.com/')) return new Response(JSON.stringify(published), { status: 200 });
    if (url.endsWith('/releases/latest')) return leadsTo('https://github.com/Beastry/stow/releases/tag/v0.1.18');
    return new Response(null, { status: 404 });
  };
  await withGitHub(answer, async ({ get, store }) => {
    await get('stow');
    published = { ...release('stow', 'v0.1.18', 'Stow-0.1.18.dmg'), assets: [] };
    store.delete('https://api.github.com/repos/Beastry/stow/releases/latest');
    assert.equal((await get('stow')).headers.get('location'), old.url);
  });
});

test('with no answer and nothing remembered, the release page is still the way out', async () => {
  await withGitHub(refused, async ({ get, asked }) => {
    globalThis.caches = undefined;
    const response = await get('octoshot');
    assert.deepEqual(asked, [
      'https://api.github.com/repos/Beastry/Octoshot/releases/latest',
      'https://github.com/Beastry/Octoshot/releases/latest',
    ]);
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('location'), 'https://github.com/Beastry/Octoshot/releases/latest');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('x-release-from'), 'nowhere');
  });
});

test('download routes are invoked and product pages are not', () => {
  const routes = JSON.parse(read('public/_routes.json'));
  for (const path of downloadRoutes()) assert.ok(routes.include.includes(path), path);
  for (const excluded of ['/stow', '/stow/*', '/mijiabar', '/mijiabar/*', '/octoshot', '/octoshot/*', '/llms.txt']) {
    assert.ok(routes.exclude.includes(excluded), excluded);
  }
  assert.equal(routes.include.some((path) => path.startsWith('/letterbee')), false);
  const redirects = read('public/_redirects');
  for (const slug of ['stow', 'mijiabar', 'octoshot']) {
    assert.match(redirects, new RegExp(`^/download/${slug}/ /download/${slug} 301$`, 'm'));
  }
  assert.match(redirects, /^\/zh\/\s+\/zh\s+301$/m);
  assert.match(redirects, /# BEGIN MASCOT REDIRECTS/);
  assert.match(redirects, /# END SIZED REDIRECTS/);
  assert.match(read('public/_headers'), /\/media\/h\/\*[\s\S]*immutable/);
});

test('direct download buttons use the stable address and release lists stay', () => {
  const stow = read('public/stow/index.html');
  assert.equal(stow.split('href="/download/stow"').length - 1, 4);
  assert.equal(stow.split('https://github.com/Beastry/stow/releases/download/v0.1.13/Stow-0.1.13.dmg').length - 1, 0);
  assert.match(stow, /href="https:\/\/github\.com\/Beastry\/stow\/releases\/latest">latest GitHub release/);
  assert.match(stow, /\/download\/stow still resolves that file/);

  for (const path of ['public/mijiabar/index.html', 'public/mijiabar/zh-CN.html', 'public/mijiabar/zh-TW.html']) {
    const html = read(path);
    assert.equal(html.split('href="/download/mijiabar"').length - 1, 4, path);
    assert.equal(html.split('releases/download/v0.1.16').length - 1, 0, path);
    assert.match(html, /href="https:\/\/github\.com\/Beastry\/MijiaBar\/releases"/, path);
  }

  for (const path of ['public/octoshot/zh/index.html', 'public/octoshot/en/index.html']) {
    const html = read(path);
    assert.equal(html.split('href="/download/octoshot"').length - 1, 4, path);
    assert.equal(html.split('data-fallback="/download/octoshot"').length - 1, 4, path);
    assert.match(html, /data-api="https:\/\/api\.github\.com\/repos\/Beastry\/Octoshot\/releases\/latest"/, path);
    assert.equal(html.split('Octoshot-v0.3.3-macOS.dmg"').length - 1, 0, path);
  }

  const docs = read('public/octoshot/zh/docs/getting-started/index.html');
  assert.match(docs, /href="\/download\/octoshot"/);
  assert.match(docs, /data-fallback="\/download\/octoshot"/);
  assert.doesNotMatch(read('public/letterbee/index.html'), /\/download\/stow|\/download\/mijiabar|\/download\/octoshot/);
  assert.match(read('public/_headers'), /\/media\/h\/\*[\s\S]*immutable/);
});

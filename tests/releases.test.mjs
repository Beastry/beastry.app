import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { products } from '../src/data/site.ts';
import { matchRelease } from '../src/lib/releases.ts';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

function asset(name, url) {
  return { name, state: 'uploaded', browser_download_url: url };
}

test('a release match keeps version, filename, download URL, and notes together', () => {
  const tag = 'v0.1.13';
  const name = 'Stow-0.1.13.dmg';
  const url = `https://github.com/Beastry/stow/releases/download/${tag}/${name}`;
  const matched = matchRelease(
    {
      tag_name: tag,
      draft: false,
      prerelease: false,
      published_at: '2026-11-29T12:51:38Z',
      assets: [asset('appcast.xml', url.replace(name, 'appcast.xml')), asset(name, url)],
    },
    'stow',
  );
  assert.equal(matched.tag, tag);
  assert.equal(matched.assetName, name);
  assert.equal(matched.url, url);
  assert.equal(matched.published, '2026-11-29');
  assert.equal(matched.notesUrl, 'https://github.com/Beastry/stow/releases/tag/v0.1.13');
});

test('drafts, prereleases, and a missing installer do not replace the pin', () => {
  const url = 'https://github.com/Beastry/MijiaBar/releases/download/v0.1.16/MijiaBar-0.1.16.dmg';
  const good = {
    tag_name: 'v0.1.16',
    published_at: '2026-11-11T07:55:27Z',
    assets: [asset('MijiaBar-0.1.16.dmg', url)],
  };
  assert.equal(matchRelease({ ...good, draft: true }, 'mijiabar'), null);
  assert.equal(matchRelease({ ...good, prerelease: true }, 'mijiabar'), null);
  assert.equal(matchRelease({ ...good, assets: [] }, 'mijiabar'), null);
  assert.equal(matchRelease({ tag_name: 'v0.1', assets: [] }, 'stow'), null);
});

test('Octoshot uses the uploaded dmg, not the appcast', () => {
  const dmg = 'https://github.com/Beastry/Octoshot/releases/download/v0.3.3/Octoshot-v0.3.3-macOS.dmg';
  const matched = matchRelease(
    {
      tag_name: 'v0.3.3',
      published_at: '2026-11-14T14:00:44Z',
      assets: [
        asset('appcast.xml', 'https://github.com/Beastry/Octoshot/releases/download/v0.3.3/appcast.xml'),
        asset('Octoshot-v0.3.3-macOS.dmg', dmg),
      ],
    },
    'octoshot',
  );
  assert.equal(matched.url, dmg);
  assert.equal(matched.assetName, 'Octoshot-v0.3.3-macOS.dmg');
});

test('each pinned card cites one version in the fallback and the page updates every field', () => {
  const layout = read('src/layouts/Base.astro');
  const list = read('src/components/DownloadList.astro');
  assert.match(layout, /matchRelease/);
  assert.match(layout, /next\.notesUrl/);
  assert.match(layout, /next\.assetName/);
  assert.match(layout, /dataset\.releaseAsset/);
  assert.match(layout, /dataset\.releaseNotes/);
  assert.match(list, /data-release-asset/);
  assert.match(list, /data-release-notes/);
  assert.match(list, /sourceRestZh/);
  assert.doesNotMatch(read('src/data/site.ts'), /Stow-0\.1\.11\.dmg|v0\.1\.11/);

  for (const product of products) {
    const file = product.download;
    if (!file) continue;
    const bare = file.version.slice(1);
    assert.equal(file.assetName.includes(bare), true, product.slug);
    assert.equal(file.href.endsWith(`/${file.version}/${file.assetName}`), true, product.slug);
    assert.equal(file.releaseUrl.endsWith(`/${file.version}`), true, product.slug);
    const note = `${file.version} ${file.published} ${file.assetName} ${file.sourceRestZh} ${file.sourceRestEn}`;
    const versions = note.match(/\d+\.\d+\.\d+/g);
    assert.ok(versions.every((value) => value === bare), `${product.slug} mixes ${versions}`);
  }
});

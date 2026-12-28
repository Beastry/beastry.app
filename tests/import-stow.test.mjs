import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { products } from '../src/data/site.ts';
import { belongsToSite, mergePage } from '../scripts/import-stow.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('a change on Stow’s own site is merged without losing what this site adds', () => {
  const base = ['<nav>', 'a', 'b', 'c', 'old words', 'd', ''].join('\n');
  const ours = ['<nav class="beastry">', 'a', 'b', 'c', 'old words', 'd', ''].join('\n');
  const theirs = ['<nav>', 'a', 'b', 'c', 'new words', 'd', ''].join('\n');
  assert.deepEqual(mergePage(ours, base, theirs), {
    text: ['<nav class="beastry">', 'a', 'b', 'c', 'new words', 'd', ''].join('\n'),
    conflicts: 0,
  });
  const clash = mergePage('ours\n', 'base\n', 'theirs\n');
  assert.equal(clash.conflicts, 1);
  assert.match(clash.text, /<<<<<<< this site\nours\n=======\ntheirs\n>>>>>>> Beastry\/stow/);
  assert.equal(belongsToSite('website/index.html'), true);
  assert.equal(belongsToSite('website/assets/readme/around-dark.webp'), false);
  assert.equal(belongsToSite('README.md'), false);
});

test('Stow’s page is finished, and its version and source are the recorded ones', () => {
  const html = read('public/stow/index.html');
  assert.doesNotMatch(html, /^(<{7}|={7}|>{7})/m);
  const { version, assetName } = products.find(({ slug }) => slug === 'stow').download;
  assert.equal(html.match(/data-stow-version>([^<]+)</)[1], version.slice(1));
  assert.equal(html.match(/data-stow-file>([^<]+)</)[1], assetName);
  assert.equal(existsSync(new URL(`../public/stow/release-notes/${version}.md`, import.meta.url)), true, version);
  const { commit } = JSON.parse(read('src/data/stow-source.json'));
  assert.equal(read('docs/asset-sources.md').includes(`\`${commit}\``), true, `docs/asset-sources.md does not name ${commit}`);
});

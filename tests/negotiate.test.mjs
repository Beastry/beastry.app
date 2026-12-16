import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { onRequest } from '../functions/_middleware.ts';
import { langStorageKey } from '../src/i18n.ts';
import { downloadRoutes } from '../src/lib/download.ts';
import {
  langFromAcceptLanguage,
  languageRedirect,
  legacyPaths,
  negotiatedRoutes,
  preferredLang,
} from '../src/lib/negotiate.ts';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

function redirect(path, headers = {}) {
  return languageRedirect(new Request(`https://beastry.app${path}`, { headers }));
}

function location(path, headers) {
  const response = redirect(path, headers);
  assert.ok(response, `${path} should redirect`);
  assert.equal(response.status, 302);
  assert.notEqual(response.status, 301);
  assert.equal(response.headers.get('vary'), 'Accept-Language, Cookie');
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.equal(response.headers.get('cdn-cache-control'), 'no-store');
  assert.equal(response.headers.get('set-cookie'), null);
  return response.headers.get('location');
}

test('Accept-Language picks zh or en, and an unusable header defaults to Chinese', () => {
  assert.equal(langFromAcceptLanguage('zh-CN'), 'zh');
  assert.equal(langFromAcceptLanguage('zh-Hans,zh;q=0.9'), 'zh');
  assert.equal(langFromAcceptLanguage('en'), 'en');
  assert.equal(langFromAcceptLanguage('en-US'), 'en');
  assert.equal(langFromAcceptLanguage('en-US,en;q=0.9'), 'en');
  assert.equal(langFromAcceptLanguage('fr,zh-CN;q=0.9,en;q=0.8'), 'zh');
  assert.equal(langFromAcceptLanguage('de,en;q=0.8,zh;q=0.4'), 'en');
  assert.equal(langFromAcceptLanguage('en;q=0,zh-CN;q=0.2'), 'zh');
  assert.equal(langFromAcceptLanguage('fr'), null);
  assert.equal(langFromAcceptLanguage('*'), null);
  assert.equal(langFromAcceptLanguage(''), null);
  assert.equal(langFromAcceptLanguage(null), null);
  assert.equal(preferredLang(null, null), 'zh');
  assert.equal(preferredLang(null, 'fr-FR,fr;q=0.9'), 'zh');
  assert.equal(preferredLang(`${langStorageKey}=en`, 'zh-CN'), 'en');
  assert.equal(preferredLang(`a=1; ${langStorageKey}=zh; b=2`, 'en-US'), 'zh');
  assert.equal(preferredLang(`${langStorageKey}=nope`, 'en'), 'en');
});

test('/ and legacy paths redirect from the header, the cookie, or the Chinese default', () => {
  assert.equal(location('/', { 'Accept-Language': 'zh-CN' }), '/zh');
  assert.equal(location('/', { 'Accept-Language': 'en' }), '/en');
  assert.equal(location('/', { 'Accept-Language': 'en-US' }), '/en');
  assert.equal(location('/', {}), '/zh');
  assert.equal(location('/', { 'Accept-Language': '' }), '/zh');
  assert.equal(location('/', { 'Accept-Language': 'fr' }), '/zh');
  assert.equal(location('/?ref=test', { 'Accept-Language': 'en' }), '/en?ref=test');
  assert.equal(location('/', { Cookie: `${langStorageKey}=en`, 'Accept-Language': 'zh-CN' }), '/en');
  assert.equal(location('/', { Cookie: `${langStorageKey}=zh`, 'Accept-Language': 'en-US' }), '/zh');

  for (const path of legacyPaths) {
    assert.equal(location(path, { 'Accept-Language': 'zh-CN' }), `/zh${path}`);
    assert.equal(location(path, { 'Accept-Language': 'en' }), `/en${path}`);
    assert.equal(location(`${path}/`, { 'Accept-Language': 'en-US' }), `/en${path}`);
    assert.equal(location(path, {}), `/zh${path}`);
  }
  assert.equal(location('/community?ref=test', { 'Accept-Language': 'en' }), '/en/community?ref=test');
  assert.equal(location('/community/?ref=test', { 'Accept-Language': 'zh-CN' }), '/zh/community?ref=test');
  assert.equal(
    location('/help?ref=test', { Cookie: `${langStorageKey}=en`, 'Accept-Language': 'zh-CN' }),
    '/en/help?ref=test',
  );
});

test('localized URLs, product sites, and llms.txt are not redirected', () => {
  for (const path of [
    '/zh',
    '/zh/',
    '/en',
    '/en/',
    '/zh/community',
    '/en/community',
    '/zh/projects',
    '/en/help',
    '/stow/',
    '/stow',
    '/mijiabar/',
    '/mijiabar/zh-CN',
    '/mijiabar/zh-CN.html',
    '/mijiabar/zh-TW',
    '/mijiabar/zh-TW.html',
    '/octoshot/en/',
    '/octoshot/zh/',
    '/llms.txt',
    '/download/stow',
    '/download/stow/',
    '/download/mijiabar',
    '/download/octoshot/',
    '/works/',
    '/participate/',
    '/favicon.svg',
  ]) {
    assert.equal(redirect(path, { 'Accept-Language': 'en' }), null, path);
    assert.equal(redirect(path, { Cookie: `${langStorageKey}=zh`, 'Accept-Language': 'en' }), null, path);
  }
});

test('the Pages middleware returns the redirect or the static asset', async () => {
  const negotiated = await onRequest({
    request: new Request('https://beastry.app/community?ref=test', { headers: { 'Accept-Language': 'en' } }),
    next: () => {
      throw new Error('static asset should not be read');
    },
  });
  assert.equal(negotiated.status, 302);
  assert.equal(negotiated.headers.get('location'), '/en/community?ref=test');

  let fellThrough = false;
  const asset = await onRequest({
    request: new Request('https://beastry.app/llms.txt', { headers: { 'Accept-Language': 'zh-CN' } }),
    next: () => {
      fellThrough = true;
      return new Response('index', { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    },
  });
  assert.equal(fellThrough, true);
  assert.equal(asset.status, 200);
  assert.equal(await asset.text(), 'index');
  assert.match(asset.headers.get('content-type'), /text\/plain/);
});

test('Pages invokes functions for language negotiation and the stable downloads', () => {
  const routes = JSON.parse(read('public/_routes.json'));
  assert.equal(routes.version, 1);
  assert.deepEqual(routes.include, [...negotiatedRoutes(), ...downloadRoutes()]);
  for (const excluded of ['/stow', '/stow/*', '/mijiabar', '/mijiabar/*', '/octoshot', '/octoshot/*', '/llms.txt', '/zh', '/zh/*', '/en', '/en/*']) {
    assert.ok(routes.exclude.includes(excluded), excluded);
  }
  const redirects = read('public/_redirects');
  for (const path of legacyPaths) {
    assert.doesNotMatch(redirects, new RegExp(`^${path}\\s`, 'm'));
  }
});

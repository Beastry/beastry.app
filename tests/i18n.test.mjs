import assert from 'node:assert/strict';
import test from 'node:test';
import { langOfPath, localize, unlocalize } from '../src/i18n.ts';
import { keepLanguage } from '../src/lib/keep-language.ts';

test('paths move between /zh and /en', () => {
  assert.equal(localize('en', '/projects'), '/en/projects');
  assert.equal(localize('zh', '/'), '/zh');
  assert.equal(localize('zh', '/#downloads'), '/zh#downloads');
  assert.equal(localize('en', '/help/'), '/en/help');
  assert.equal(unlocalize('/en/projects.html'), '/projects');
  assert.equal(unlocalize('/zh.html'), '/');
  assert.equal(unlocalize('/zh/'), '/');
  assert.equal(unlocalize('/en/help'), '/help');
  assert.equal(langOfPath('/en'), 'en');
  assert.equal(langOfPath('/zh.html'), 'zh');
  assert.equal(langOfPath('/zh/community.html'), 'zh');
  assert.equal(langOfPath('/'), undefined);
  assert.equal(langOfPath('/zhuyin'), undefined);
  assert.equal(langOfPath('/stow/'), undefined);
});

test('each published page keeps only its own language', () => {
  const body =
    '<body><h1><span lang="zh-Hans">先用起来</span><span lang="en">Use them now</span></h1>' +
    '<div lang="zh-Hans"><p>嵌套<a href="/zh">链接</a></p></div>' +
    '<nav><a lang="zh-Hans" data-keep-lang href="/zh">中文</a><a lang="en" href="/en">EN</a></nav></body>';
  const en = keepLanguage(`<html lang="en">${body}</html>`, 'zh-Hans');
  assert.match(en, /Use them now/);
  assert.doesNotMatch(en, /先用起来|嵌套|链接/);
  assert.match(en, /中文/, 'data-keep-lang survives');
  assert.match(en, /<html lang="en">/, 'the root lang attribute is not touched');
  const zh = keepLanguage(`<html lang="zh-Hans">${body}</html>`, 'en');
  assert.match(zh, /先用起来/);
  assert.doesNotMatch(zh, /Use them now|>EN</);
  assert.equal(keepLanguage('<p>plain</p>', 'en'), '<p>plain</p>');
});

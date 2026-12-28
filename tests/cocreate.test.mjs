import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  ideaExcerpt,
  loadCommunity,
  mergeWindow,
  plusOne,
  publicCount,
  renderIdeas,
  renderMergeCount,
  renderPulls,
  renderStatsNote,
  renderTasks,
} from '../src/lib/cocreate.ts';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('idea cards use the GitHub payload and escape text', () => {
  const html = renderIdeas(
    {
      status: 'ready',
      truncated: false,
      items: [
        {
          number: 1,
          title: '<script>alert(1)</script>',
          html_url: 'https://github.com/Beastry/ideas/issues/1',
          body: '## 要解决什么 / Problem\n\n<script>alert(2)</script> 需要一个本地工具。\n\n## 大致方案 / Proposal\n\n不要把方案写进摘要。',
          created_at: '2026-11-03T09:18:00Z',
          user: { login: 'neardws', html_url: 'https://github.com/neardws' },
          labels: [{ name: 'idea' }, { name: '构思' }],
          reactions: { '+1': 3 },
        },
      ],
    },
    'zh',
  );
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /https:\/\/github.com\/Beastry\/ideas\/issues\/1/);
  assert.match(html, /@neardws/);
  assert.match(html, /idea/);
  assert.match(html, /构思/);
  assert.match(html, /需要一个本地工具/);
  assert.doesNotMatch(html, /不要把方案写进摘要/);
  assert.match(html, /到 GitHub 留言或 \+1/);
  assert.doesNotMatch(html, /GitHub 上的 \+1/);
  assert.equal(plusOne({}), 0);
  assert.equal(plusOne({ reactions: { '+1': -2 } }), 0);
});

test('empty and failed GitHub reads are not example cards', () => {
  assert.match(renderIdeas({ status: 'empty' }, 'en'), /no open issues/i);
  assert.match(renderIdeas({ status: 'unavailable' }, 'zh'), /读不到 GitHub/);
  assert.match(renderTasks({ status: 'empty' }, 'zh'), /不另存一份任务清单|没有标了 help wanted/);
  assert.match(renderTasks({ status: 'empty' }, 'en'), /no open issues labeled help wanted or good first issue/i);
  assert.match(renderPulls({ status: 'empty' }, 'en'), /no pull requests merged/i);
  assert.match(renderTasks({ status: 'unavailable' }, 'en'), /could not be read/i);
  assert.doesNotMatch(renderIdeas({ status: 'empty' }, 'zh'), /剪贴板|PDF/);
  assert.doesNotMatch(renderTasks({ status: 'empty' }, 'zh'), /<a class="card"/);
  assert.equal(publicCount({ status: 'empty' }), '0');
  assert.equal(publicCount({ status: 'unavailable' }), '—');
  assert.equal(publicCount({ status: 'ready', items: [{}, {}, {}], truncated: true }), '3+');
});

test('loader keeps ideas, labeled tasks, and a 7-day merge window apart', async () => {
  const now = new Date('2026-11-29T15:00:00Z');
  const seen = [];
  const routes = new Map([
    [
      'ideas',
      [
        {
          title: 'Real idea',
          html_url: 'https://github.com/Beastry/ideas/issues/9',
          body: '## 要解决什么 / Problem\n\n一个真实的问题。\n\n## 大致方案 / Proposal\n\n方案正文。',
        },
        { title: 'Not an idea', html_url: 'https://github.com/Beastry/ideas/pull/3', pull_request: { url: 'x' } },
      ],
    ],
    [
      'help',
      {
        total_count: 1,
        items: [{ title: 'Both labels', html_url: 'https://github.com/Beastry/stow/issues/4', labels: [{ name: 'help wanted' }] }],
      },
    ],
    [
      'good',
      {
        total_count: 1,
        items: [{ title: 'Both labels', html_url: 'https://github.com/Beastry/stow/issues/4', labels: [{ name: 'good first issue' }] }],
      },
    ],
    [
      'pulls',
      {
        total_count: 2,
        items: [
          {
            number: 8,
            title: 'Merged work',
            html_url: 'https://github.com/Beastry/stow/pull/8',
            repository_url: 'https://api.github.com/repos/Beastry/stow',
            user: { login: 'skyswordw' },
            pull_request: { merged_at: '2026-11-28T02:00:00Z' },
          },
          {
            number: 7,
            title: 'Older merge',
            html_url: 'https://github.com/Beastry/stow/pull/7',
            repository_url: 'https://api.github.com/repos/Beastry/stow',
            pull_request: { merged_at: '2026-11-22T02:00:00Z' },
          },
        ],
      },
    ],
  ]);
  const fetchImpl = async (url) => {
    const href = String(url);
    seen.push(href);
    return {
      ok: true,
      json: async () => {
        if (href.includes('/repos/Beastry/ideas/issues')) return routes.get('ideas');
        if (href.includes('help%20wanted')) return routes.get('help');
        if (href.includes('good%20first%20issue')) return routes.get('good');
        return routes.get('pulls');
      },
    };
  };
  const state = await loadCommunity(fetchImpl, now);
  assert.equal(state.window.since, '2026-11-22');
  assert.equal(state.window.days, 7);
  assert.equal(mergeWindow(now).since, '2026-11-22');
  const pullsUrl = seen.find((href) => href.includes('merged'));
  assert.ok(pullsUrl);
  assert.match(pullsUrl, /2026-11-22/);
  assert.match(pullsUrl, /is%3Apr|is:pr/);
  assert.doesNotMatch(pullsUrl, /help%20wanted|good%20first/);
  assert.equal(state.ideas.status, 'ready');
  assert.equal(state.ideas.items.length, 1);
  assert.equal(state.ideas.items[0].title, 'Real idea');
  assert.equal(state.tasks.status, 'ready');
  assert.equal(state.tasks.total, 1);
  assert.equal(state.tasks.items.length, 1);
  assert.equal(state.tasks.items[0].title, 'Both labels');
  assert.equal(publicCount(state.tasks), '1');
  assert.equal(state.pulls.status, 'ready');
  assert.equal(state.pulls.total, 2);
  assert.equal(state.pulls.items[0].title, 'Merged work');
  assert.match(renderPulls(state.pulls, 'zh', now), /stow #8/);
  assert.match(renderPulls(state.pulls, 'en', now), /@skyswordw/);
  assert.match(renderStatsNote(state, 'zh'), /最近 7 天/);
  assert.match(renderStatsNote(state, 'zh'), /2026 年 11 月 22 日/);
  assert.match(renderStatsNote(state, 'en'), /last 7 days/);
  assert.match(renderStatsNote(state, 'en'), /help wanted or good first issue/);
  assert.equal(renderMergeCount(state.pulls, 'zh'), '最近 7 天 2 条');
  assert.equal(ideaExcerpt(state.ideas.items[0].body), '一个真实的问题。');
});

test('a failed labeled-task search is unavailable, not an empty task list', async () => {
  const fetchImpl = async (url) => {
    const href = String(url);
    if (href.includes('help%20wanted')) return { ok: false, json: async () => ({}) };
    if (href.includes('/repos/')) return { ok: true, json: async () => [] };
    return { ok: true, json: async () => ({ total_count: 0, items: [] }) };
  };
  const state = await loadCommunity(fetchImpl, new Date('2026-11-29T00:00:00Z'));
  assert.equal(state.ideas.status, 'empty');
  assert.equal(state.tasks.status, 'unavailable');
  assert.equal(publicCount(state.tasks), '—');
  assert.match(renderTasks(state.tasks, 'en'), /could not be read/i);
  assert.doesNotMatch(renderTasks(state.tasks, 'en'), /no open issues labeled/i);
  assert.match(renderStatsNote(state, 'en'), /not counted as zero/i);
});

test('an unfinished task search is not reported as an exact zero or an exact total', async () => {
  const fetchImpl = async (url) => {
    const href = String(url);
    if (href.includes('help%20wanted')) {
      return {
        ok: true,
        json: async () => ({
          total_count: 40,
          items: [{ title: 'Visible task', html_url: 'https://github.com/Beastry/stow/issues/4' }],
        }),
      };
    }
    if (href.includes('good%20first%20issue')) return { ok: true, json: async () => ({ total_count: 0, items: [] }) };
    if (href.includes('/repos/')) return { ok: true, json: async () => [] };
    return { ok: true, json: async () => ({ total_count: 0, items: [] }) };
  };
  const state = await loadCommunity(fetchImpl);
  assert.equal(state.tasks.status, 'ready');
  assert.equal(state.tasks.truncated, true);
  assert.equal(publicCount(state.tasks), '1+');
  assert.match(renderTasks(state.tasks, 'zh'), /至少这么多/);
});

test('the community page does not store votes or ship sample issues', () => {
  const page = read('src/pages/[lang]/community.astro');
  const lib = read('src/lib/cocreate.ts');
  const css = read('src/styles/global.css');
  assert.match(page, /ideaIssue/);
  assert.match(page, /title=%5BStory%5D%20/);
  assert.match(page, /04-fable-beasts\.md/);
  assert.match(page, /href=\{localize\(lang, '\/agents'\)\}/);
  assert.match(page, /href="\/llms\.txt"/);
  assert.match(page, /阅读 https:\/\/beastry\.app\/llms\.txt，从这一页还开着的条目开始。/);
  assert.match(page, /Read https:\/\/beastry\.app\/llms\.txt and start from an open item on the Take part page\./);
  // The heading matches the menu, and the introduction says what a visitor can do and needs.
  assert.match(page, /<h1><span lang="zh-Hans">参与<\/span><span lang="en">Take part<\/span><\/h1>/);
  assert.match(page, /需要一个 GitHub 账号/);
  assert.match(page, /you need a GitHub account/);
  assert.match(page, /不决定优先级/);
  assert.match(page, /does not set priority/);
  assert.match(page, /不是把它收成正式品牌资产/);
  assert.match(page, /no assignment form/);
  assert.match(page, /<details/);
  assert.match(page, /class="page participate"/);
  assert.match(page, /id="idea-board"/);
  assert.match(page, /loadCommunity/);
  assert.doesNotMatch(page, /剪贴板|PDF 管理/);
  assert.doesNotMatch(page, /path-grid|help-list|board-card/);
  assert.doesNotMatch(`${page}\n${lib}`, /localStorage/);
  assert.doesNotMatch(page, /data-lang-set="both"|中英/);
  const agent = page.indexOf('交给你的 agent');
  const ideas = page.indexOf('正在收集的想法');
  const tasks = page.indexOf('可以帮忙的任务');
  const merges = page.indexOf('最近合并的改动');
  const start = page.indexOf('从哪里开始');
  const rights = page.indexOf('权利与说明');
  assert.ok(agent < ideas && ideas < tasks && tasks < merges && merges < start && start < rights);
  assert.match(css, /\.participate \.idea-grid/);
  assert.match(css, /\.participate \.repo-chips/);
  assert.doesNotMatch(css.slice(0, css.indexOf('Participate page only')), /\.participate/);
});

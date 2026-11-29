/** Read-only shaping of public GitHub responses. Nothing here is stored on the site. */

export type Lang = 'zh' | 'en';

export interface GhUser {
  login?: string;
  html_url?: string;
}

export interface GhPullRequest {
  merged_at?: string | null;
}

export interface GhIssue {
  number?: number;
  title?: string;
  html_url?: string;
  body?: string | null;
  comments?: number;
  created_at?: string;
  updated_at?: string;
  closed_at?: string | null;
  user?: GhUser | null;
  labels?: Array<{ name?: string } | string>;
  assignees?: GhUser[];
  reactions?: { '+1'?: number };
  pull_request?: GhPullRequest | null;
  repository_url?: string;
}

export type ListResult =
  | { status: 'ready'; items: GhIssue[]; truncated: boolean }
  | { status: 'empty' }
  | { status: 'unavailable' };

export type SearchResult =
  | { status: 'ready'; total: number; items: GhIssue[]; truncated: boolean; listIncomplete?: boolean }
  | { status: 'empty' }
  | { status: 'unavailable' };

/** Inclusive UTC start of the merge window: the query day minus this many days. */
export const MERGE_WINDOW_DAYS = 7;
export const MERGE_LIST_LIMIT = 8;

export interface QueryWindow {
  /** YYYY-MM-DD, inclusive, UTC. */
  since: string;
  /** ISO timestamp of the request. */
  queriedAt: string;
  days: number;
}

export interface BoardState {
  ideas: ListResult;
  tasks: SearchResult;
  pulls: SearchResult;
  window: QueryWindow;
}

export const ideasUrl = 'https://api.github.com/repos/Beastry/ideas/issues?state=open&per_page=30';
export const helpWantedUrl =
  'https://api.github.com/search/issues?q=org%3ABeastry%20is%3Aissue%20is%3Aopen%20label%3A%22help%20wanted%22&per_page=100';
export const goodFirstUrl =
  'https://api.github.com/search/issues?q=org%3ABeastry%20is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22&per_page=100';

const headers = { Accept: 'application/vnd.github+json' };
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function mergeWindow(now = new Date()): QueryWindow {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - MERGE_WINDOW_DAYS);
  return {
    since: start.toISOString().slice(0, 10),
    queriedAt: now.toISOString(),
    days: MERGE_WINDOW_DAYS,
  };
}

export function mergedPullsUrl(since: string): string {
  const params = new URLSearchParams({
    q: `org:Beastry is:pr is:merged merged:>=${since}`,
    sort: 'updated',
    order: 'desc',
    per_page: '100',
  });
  return `https://api.github.com/search/issues?${params.toString()}`;
}

export function mergedSearchHref(since: string): string {
  return `https://github.com/search?q=${encodeURIComponent(`org:Beastry is:pr is:merged merged:>=${since}`)}&type=pullrequests`;
}

export function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function isPull(item: GhIssue): boolean {
  return Boolean(item.pull_request);
}

export function labelNames(issue: GhIssue): string[] {
  return (issue.labels ?? [])
    .map((label) => (typeof label === 'string' ? label : label.name || ''))
    .filter((name) => name.length > 0);
}

export function plusOne(issue: GhIssue): number {
  const count = issue.reactions?.['+1'];
  return typeof count === 'number' && Number.isFinite(count) && count >= 0 ? count : 0;
}

export function ideaExcerpt(body: string | null | undefined): string {
  if (!body) return '';
  const cleaned = body.replace(/<!--[\s\S]*?-->/g, '');
  const match = cleaned.match(/##\s*要解决什么\s*\/\s*Problem\s*\r?\n+([\s\S]*?)(?=\r?\n##\s|$)/);
  let text = (match?.[1] ?? '').trim();
  if (!text) {
    text =
      cleaned
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find((line) => line.length > 0 && !line.startsWith('#')) ?? '';
  }
  text = text
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/^[-*]\s+/gm, '')
    .replace(/[`*_>~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= 180) return text;
  return `${text.slice(0, 179).trimEnd()}…`;
}

export function formatUtcDate(isoDay: string, lang: Lang): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDay);
  if (!match) return isoDay;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return isoDay;
  if (lang === 'en') return `${day} ${EN_MONTHS[month - 1]} ${year}`;
  return `${year} 年 ${month} 月 ${day} 日`;
}

export function formatCalendar(iso: string | undefined, lang: Lang): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  if (lang === 'en') return `${date.getDate()} ${EN_MONTHS[date.getMonth()]}`;
  return `${date.getMonth() + 1} 月 ${date.getDate()} 日`;
}

export function formatWhen(iso: string | undefined, lang: Lang, now = new Date()): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const clock = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  const key = (value: Date) => `${value.getFullYear()}-${value.getMonth()}-${value.getDate()}`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (key(date) === key(now)) return lang === 'en' ? `Today, ${clock}` : `今天 ${clock}`;
  if (key(date) === key(yesterday)) return lang === 'en' ? `Yesterday, ${clock}` : `昨天 ${clock}`;
  return formatCalendar(iso, lang);
}

function text(lang: Lang, zh: string, en: string): string {
  return lang === 'en' ? en : zh;
}

function githubHref(value: string | undefined, fallback: string): string {
  if (value && value.startsWith('https://github.com/Beastry/')) return value;
  return fallback;
}

function repoName(issue: GhIssue): string {
  const parts = (issue.repository_url || '').split('/');
  return parts[parts.length - 1] || 'Beastry';
}

function loginText(user: GhUser | null | undefined, lang: Lang): string {
  const login = user?.login?.trim();
  if (!login) return text(lang, '（接口没有给出登录名）', '(no login in the response)');
  return `@${login}`;
}

function mergedTime(issue: GhIssue): number {
  const raw = issue.pull_request?.merged_at || issue.closed_at || issue.updated_at || '';
  const time = Date.parse(raw);
  return Number.isNaN(time) ? 0 : time;
}

export function publicCount(result: ListResult | SearchResult): string {
  if (result.status === 'unavailable') return '—';
  if (result.status === 'empty') return '0';
  if ('total' in result) return result.truncated ? `${result.total}+` : String(result.total);
  return result.truncated ? `${result.items.length}+` : String(result.items.length);
}

export function renderMergeCount(result: SearchResult, lang: Lang): string {
  if (result.status === 'unavailable') return '—';
  const count = publicCount(result);
  return text(lang, `最近 ${MERGE_WINDOW_DAYS} 天 ${count} 条`, `${count} in the last ${MERGE_WINDOW_DAYS} days`);
}

export function renderStatsNote(state: BoardState, lang: Lang): string {
  const queried = formatUtcDate(state.window.queriedAt.slice(0, 10), lang);
  const since = formatUtcDate(state.window.since, lang);
  const base = text(
    lang,
    `数字来自 GitHub 公开记录，于 ${queried}（UTC）查询。可接手任务只计入标了 help wanted 或 good first issue 的打开 Issue。近期合并计入最近 ${state.window.days} 天，自 ${since}（UTC）起，含查询当天。`,
    `Figures come from public GitHub records, queried on ${queried} (UTC). Tasks to pick up count only open issues labeled help wanted or good first issue. Recently merged counts the last ${state.window.days} days, from ${since} (UTC) through the query day.`,
  );
  const failed = [state.ideas, state.tasks, state.pulls].some((result) => result.status === 'unavailable');
  if (!failed) return base;
  return `${base}${text(
    lang,
    ' 显示为 — 的数字这次没有读到，不记成 0。',
    ' A figure shown as — was not read this time. It is not counted as zero.',
  )}`;
}

function labelsHtml(issue: GhIssue): string {
  const labels = labelNames(issue)
    .map((name) => `<li>${escapeHtml(name)}</li>`)
    .join('');
  return labels ? `<ul class="labels">${labels}</ul>` : '';
}

function ideaCard(issue: GhIssue, lang: Lang): string {
  const href = githubHref(issue.html_url, 'https://github.com/Beastry/ideas/issues');
  const title = issue.title?.trim() || text(lang, '未命名条目', 'Untitled item');
  const excerpt = ideaExcerpt(issue.body);
  const body = excerpt ? `<p class="card-body">${escapeHtml(excerpt)}</p>` : '';
  const opened = formatCalendar(issue.created_at, lang);
  const when = opened
    ? text(lang, `${opened}提出 · 到 GitHub 留言或 +1`, `Opened ${opened} · Comment or +1 on GitHub`)
    : text(lang, '到 GitHub 留言或 +1', 'Comment or +1 on GitHub');
  const number = typeof issue.number === 'number' ? ` #${issue.number}` : '';
  return `<a class="card" href="${escapeHtml(href)}" rel="noreferrer">
    <h3>${escapeHtml(title)}</h3>
    ${body}
    ${labelsHtml(issue)}
    <p class="card-meta">
      <span>Beastry/ideas${number} · ${escapeHtml(loginText(issue.user, lang))}</span>
      <span>${escapeHtml(when)}</span>
    </p>
  </a>`;
}

function taskCard(issue: GhIssue, lang: Lang): string {
  const href = githubHref(issue.html_url, 'https://github.com/Beastry');
  const title = issue.title?.trim() || text(lang, '未命名条目', 'Untitled item');
  const excerpt = ideaExcerpt(issue.body);
  const body = excerpt ? `<p class="card-body">${escapeHtml(excerpt)}</p>` : '';
  const number = typeof issue.number === 'number' ? ` #${issue.number}` : '';
  const action = text(lang, '在这条 Issue 下留言接手', 'Comment on this issue to pick it up');
  return `<a class="card" href="${escapeHtml(href)}" rel="noreferrer">
    <h3>${escapeHtml(title)}</h3>
    ${body}
    ${labelsHtml(issue)}
    <p class="card-meta">
      <span>${escapeHtml(repoName(issue))}${number} · ${escapeHtml(loginText(issue.user, lang))}</span>
      <span>${escapeHtml(action)}</span>
    </p>
  </a>`;
}

function unavailable(lang: Lang): string {
  return `<div class="empty-card is-unavailable"><p>${text(
    lang,
    '现在读不到 GitHub。可能是访问次数到了上限。上面的链接仍然打开 GitHub 上的记录。',
    'GitHub could not be read just now. The request limit may be used up. The links above still open the record on GitHub.',
  )}</p></div>`;
}

export function renderIdeas(result: ListResult, lang: Lang): string {
  if (result.status === 'unavailable') return unavailable(lang);
  if (result.status === 'empty') {
    return `<div class="empty-card"><p>${text(
      lang,
      'Beastry/ideas 目前没有打开的 Issue。',
      'Beastry/ideas has no open issues right now.',
    )}</p></div>`;
  }
  const cards = result.items.map((issue) => ideaCard(issue, lang)).join('');
  const more = result.truncated
    ? `<p class="section-note">${text(
        lang,
        '这里最多显示接口返回的 30 条。其余在 GitHub 上。',
        'This shows at most the 30 items returned by the API. The rest are on GitHub.',
      )}</p>`
    : '';
  return `<div class="idea-grid">${cards}</div>${more}`;
}

export function renderTasks(result: SearchResult, lang: Lang): string {
  if (result.status === 'unavailable') return unavailable(lang);
  if (result.status === 'empty') {
    return `<div class="empty-card">
      <p>${text(
        lang,
        '现在没有标了 help wanted 或 good first issue 的打开 Issue。',
        'There are no open issues labeled help wanted or good first issue right now.',
      )}</p>
      <p>${text(
        lang,
        '各仓库的 Issues 仍在 GitHub 上。要接手时，在对应 Issue 下留言。合并和发布仍由维护者决定。',
        'The issues remain on GitHub. To pick one up, comment on that issue. Merging and publishing still stay with the maintainer.',
      )}</p>
    </div>`;
  }
  const cards = result.items.map((issue) => taskCard(issue, lang)).join('');
  const more = result.truncated
    ? `<p class="section-note">${text(
        lang,
        '上面的数字是这次取回的条目，后面的 + 表示至少这么多。没有标这些标签的打开 Issue 不会出现在这里。',
        'The figure is the number retrieved this time, and + means at least that many. Open issues without these labels are not listed.',
      )}</p>`
    : '';
  return `<div class="idea-grid">${cards}</div>${more}`;
}

export function renderPulls(result: SearchResult, lang: Lang, now = new Date()): string {
  if (result.status === 'unavailable') return unavailable(lang);
  if (result.status === 'empty') {
    return `<div class="empty-card"><p>${text(
      lang,
      `最近 ${MERGE_WINDOW_DAYS} 天，GitHub 没有返回已合并的 Pull Request。`,
      `GitHub returned no pull requests merged in the last ${MERGE_WINDOW_DAYS} days.`,
    )}</p></div>`;
  }
  const rows = result.items
    .map((issue) => {
      const href = githubHref(issue.html_url, 'https://github.com/Beastry');
      const title = issue.title?.trim() || text(lang, '未命名条目', 'Untitled item');
      const number = typeof issue.number === 'number' ? ` #${issue.number}` : '';
      const when = formatWhen(issue.pull_request?.merged_at || issue.closed_at || issue.updated_at, lang, now);
      const side = when
        ? `${loginText(issue.user, lang)} · ${when}`
        : loginText(issue.user, lang);
      return `<li>
        <a href="${escapeHtml(href)}" rel="noreferrer">
          <span class="repo-tag">${escapeHtml(`${repoName(issue)}${number}`)}</span>
          <span class="merge-title">${escapeHtml(title)}</span>
          <span class="merge-side">${escapeHtml(side)}</span>
        </a>
      </li>`;
    })
    .join('');
  const incomplete = result.listIncomplete
    ? `<p class="section-note">${text(
        lang,
        `GitHub 报告这 ${MERGE_WINDOW_DAYS} 天共 ${result.total} 条。下面 8 条来自按更新时间取回的前 100 条，不一定是全部里最新合并的 8 条。`,
        `GitHub reported ${result.total} in these ${MERGE_WINDOW_DAYS} days. The eight below come from the first 100 by update time, which may not be the eight most recently merged.`,
      )}</p>`
    : '';
  return `${incomplete}<ul class="merge-list">${rows}</ul>`;
}

function ideasFromPayload(payload: unknown): ListResult {
  if (!Array.isArray(payload)) return { status: 'unavailable' };
  const items = payload.filter((item): item is GhIssue => Boolean(item) && typeof item === 'object' && !isPull(item));
  if (items.length === 0) return { status: 'empty' };
  return { status: 'ready', items, truncated: payload.length >= 30 };
}

function searchFromPayload(payload: unknown): SearchResult {
  if (!payload || typeof payload !== 'object') return { status: 'unavailable' };
  const record = payload as { items?: unknown; total_count?: unknown };
  if (!Array.isArray(record.items) || typeof record.total_count !== 'number') return { status: 'unavailable' };
  const items = record.items.filter((item): item is GhIssue => Boolean(item) && typeof item === 'object');
  if (record.total_count === 0) return { status: 'empty' };
  if (items.length === 0) return { status: 'unavailable' };
  return {
    status: 'ready',
    total: record.total_count,
    items,
    truncated: items.length < record.total_count,
  };
}

function pullsFromPayload(payload: unknown): SearchResult {
  const parsed = searchFromPayload(payload);
  if (parsed.status !== 'ready') return parsed;
  const sorted = [...parsed.items].sort((a, b) => mergedTime(b) - mergedTime(a));
  return {
    status: 'ready',
    total: parsed.total,
    items: sorted.slice(0, MERGE_LIST_LIMIT),
    truncated: false,
    listIncomplete: parsed.truncated,
  };
}

function tasksFromSearches(help: SearchResult, good: SearchResult): SearchResult {
  if (help.status === 'unavailable' || good.status === 'unavailable') return { status: 'unavailable' };
  const raw = [
    ...(help.status === 'ready' ? help.items : []),
    ...(good.status === 'ready' ? good.items : []),
  ].filter((issue) => !isPull(issue));
  const seen = new Set<string>();
  const unique = raw.filter((issue) => {
    const key = issue.html_url || `${repoName(issue)}#${issue.number ?? ''}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const helpComplete = help.status !== 'ready' || help.items.length >= help.total;
  const goodComplete = good.status !== 'ready' || good.items.length >= good.total;
  if (unique.length === 0) return helpComplete && goodComplete ? { status: 'empty' } : { status: 'unavailable' };
  return {
    status: 'ready',
    total: unique.length,
    items: unique,
    truncated: !helpComplete || !goodComplete,
  };
}

async function readJson(response: Response): Promise<unknown> {
  if (!response.ok) return null;
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function loadCommunity(fetchImpl: typeof fetch, now = new Date()): Promise<BoardState> {
  const range = mergeWindow(now);
  const [ideasResponse, helpResponse, goodResponse, pullsResponse] = await Promise.all([
    fetchImpl(ideasUrl, { headers }),
    fetchImpl(helpWantedUrl, { headers }),
    fetchImpl(goodFirstUrl, { headers }),
    fetchImpl(mergedPullsUrl(range.since), { headers }),
  ]);
  const [ideasPayload, helpPayload, goodPayload, pullsPayload] = await Promise.all([
    readJson(ideasResponse),
    readJson(helpResponse),
    readJson(goodResponse),
    readJson(pullsResponse),
  ]);
  return {
    ideas: ideasFromPayload(ideasPayload),
    tasks: tasksFromSearches(searchFromPayload(helpPayload), searchFromPayload(goodPayload)),
    pulls: pullsFromPayload(pullsPayload),
    window: range,
  };
}

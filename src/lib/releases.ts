export type ReleasePattern = 'stow' | 'mijiabar' | 'octoshot';

export interface MatchedRelease {
  url: string;
  tag: string;
  /** UTC calendar day from `published_at`, or '' when that field is missing. */
  published: string;
  assetName: string;
  notesUrl: string;
}

export const releaseRepos: Record<ReleasePattern, string> = {
  stow: 'Beastry/stow',
  mijiabar: 'Beastry/MijiaBar',
  octoshot: 'Beastry/Octoshot',
};

/** What each product calls the installer of a release, such as `Stow-0.1.26.dmg` for `v0.1.26`. */
export function installerName(pattern: ReleasePattern, tag: string): string {
  if (pattern === 'octoshot') return `Octoshot-${tag}-macOS.dmg`;
  return `${pattern === 'stow' ? 'Stow' : 'MijiaBar'}-${tag.slice(1)}.dmg`;
}

interface Asset {
  name?: unknown;
  state?: unknown;
  browser_download_url?: unknown;
}

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

function assetsOf(release: Record<string, unknown>): Asset[] {
  return Array.isArray(release.assets) ? (release.assets as Asset[]) : [];
}

function isUploadedFile(asset: Asset, name: string, url: string): boolean {
  return asset?.name === name && asset.state === 'uploaded' && asset.browser_download_url === url;
}

/**
 * Latest GitHub release the mother site is willing to show.
 * Drafts and prereleases are ignored. The tag, filename, download URL, and
 * notes URL are one match, so a card cannot cite two versions.
 */
export function matchRelease(release: unknown, pattern: ReleasePattern): MatchedRelease | null {
  const body = record(release);
  if (!body || body.draft === true || body.prerelease === true) return null;
  const tag = body.tag_name;
  if (typeof tag !== 'string' || !/^v\d+\.\d+\.\d+$/.test(tag)) return null;
  const repo = releaseRepos[pattern];
  const assets = assetsOf(body);
  const published = typeof body.published_at === 'string' && /^\d{4}-\d{2}-\d{2}/.test(body.published_at)
    ? body.published_at.slice(0, 10)
    : '';
  const notesUrl = `https://github.com/${repo}/releases/tag/${tag}`;

  if (pattern === 'stow' || pattern === 'mijiabar') {
    const assetName = installerName(pattern, tag);
    const url = `https://github.com/${repo}/releases/download/${tag}/${assetName}`;
    return assets.some((asset) => isUploadedFile(asset, assetName, url))
      ? { url, tag, published, assetName, notesUrl }
      : null;
  }

  const downloadPrefix = `https://github.com/${repo}/releases/download/${tag}/`;
  const asset = assets.find(
    (item) =>
      item &&
      item.state === 'uploaded' &&
      typeof item.name === 'string' &&
      /\.dmg$/i.test(item.name) &&
      item.browser_download_url === downloadPrefix + item.name,
  );
  return asset && typeof asset.name === 'string' && typeof asset.browser_download_url === 'string'
    ? { url: asset.browser_download_url, tag, published, assetName: asset.name, notesUrl }
    : null;
}

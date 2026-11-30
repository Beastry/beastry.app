/**
 * Language-prefixed guesses and the locale paths copied from a sibling product.
 * The path names the language. The cookie and Accept-Language do not.
 * Stow has no Chinese product page, so a Chinese guess still lands on /stow/.
 * Live product URLs are not in this list.
 */
export interface ProductAlias {
  from: string;
  to: string;
}

export const productAliasStatus = 301;

export const productAliases: readonly ProductAlias[] = [
  { from: '/zh/stow', to: '/stow/' },
  { from: '/zh/stow/', to: '/stow/' },
  { from: '/en/stow', to: '/stow/' },
  { from: '/en/stow/', to: '/stow/' },
  { from: '/stow/zh', to: '/stow/' },
  { from: '/stow/zh/', to: '/stow/' },
  { from: '/stow/en', to: '/stow/' },
  { from: '/stow/en/', to: '/stow/' },
  { from: '/stow/zh-CN', to: '/stow/' },
  { from: '/stow/zh-CN/', to: '/stow/' },
  { from: '/stow/zh-cn', to: '/stow/' },
  { from: '/stow/zh-cn/', to: '/stow/' },

  { from: '/zh/mijiabar', to: '/mijiabar/zh-CN' },
  { from: '/zh/mijiabar/', to: '/mijiabar/zh-CN' },
  { from: '/en/mijiabar', to: '/mijiabar/' },
  { from: '/en/mijiabar/', to: '/mijiabar/' },
  { from: '/mijiabar/zh', to: '/mijiabar/zh-CN' },
  { from: '/mijiabar/zh/', to: '/mijiabar/zh-CN' },
  { from: '/mijiabar/en', to: '/mijiabar/' },
  { from: '/mijiabar/en/', to: '/mijiabar/' },
  { from: '/mijiabar/zh-cn', to: '/mijiabar/zh-CN' },
  { from: '/mijiabar/zh-cn/', to: '/mijiabar/zh-CN' },

  { from: '/zh/octoshot', to: '/octoshot/zh/' },
  { from: '/zh/octoshot/', to: '/octoshot/zh/' },
  { from: '/en/octoshot', to: '/octoshot/en/' },
  { from: '/en/octoshot/', to: '/octoshot/en/' },
  { from: '/octoshot/zh-CN', to: '/octoshot/zh/' },
  { from: '/octoshot/zh-CN/', to: '/octoshot/zh/' },
  { from: '/octoshot/zh-cn', to: '/octoshot/zh/' },
  { from: '/octoshot/zh-cn/', to: '/octoshot/zh/' },
];

const aliasTo = new Map(productAliases.map((alias) => [alias.from, alias.to]));

/** Redirect target for a guessed product path, or null when the request should be served as-is. */
export function productAliasLocation(pathname: string): string | null {
  return aliasTo.get(pathname) ?? null;
}

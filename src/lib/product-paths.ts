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
  { from: '/mijiabar/zh-tw', to: '/mijiabar/zh-TW' },
  { from: '/mijiabar/zh-tw/', to: '/mijiabar/zh-TW' },
  { from: '/mijiabar/zh-TW/', to: '/mijiabar/zh-TW' },

  { from: '/zh/octoshot', to: '/octoshot/zh/' },
  { from: '/zh/octoshot/', to: '/octoshot/zh/' },
  { from: '/en/octoshot', to: '/octoshot/en/' },
  { from: '/en/octoshot/', to: '/octoshot/en/' },
  { from: '/octoshot/zh-CN', to: '/octoshot/zh/' },
  { from: '/octoshot/zh-CN/', to: '/octoshot/zh/' },
  { from: '/octoshot/zh-cn', to: '/octoshot/zh/' },
  { from: '/octoshot/zh-cn/', to: '/octoshot/zh/' },

  // These intros are bilingual, so a language guess lands on the same page.
  // LetterBee is not in this list. /zh/letterbee and /en/letterbee are the intro.
  // /letterbee/ is the live app on the custom domain and must not be the target.
  { from: '/zh/agentkey', to: '/agentkey/' },
  { from: '/zh/agentkey/', to: '/agentkey/' },
  { from: '/en/agentkey', to: '/agentkey/' },
  { from: '/en/agentkey/', to: '/agentkey/' },
  { from: '/zh/splatty', to: '/splatty/' },
  { from: '/zh/splatty/', to: '/splatty/' },
  { from: '/en/splatty', to: '/splatty/' },
  { from: '/en/splatty/', to: '/splatty/' },
  { from: '/zh/clipboard', to: '/clipboard/' },
  { from: '/zh/clipboard/', to: '/clipboard/' },
  { from: '/en/clipboard', to: '/clipboard/' },
  { from: '/en/clipboard/', to: '/clipboard/' },
  { from: '/zh/pdf-reader', to: '/pdf-reader/' },
  { from: '/zh/pdf-reader/', to: '/pdf-reader/' },
  { from: '/en/pdf-reader', to: '/pdf-reader/' },
  { from: '/en/pdf-reader/', to: '/pdf-reader/' },
  { from: '/zh/jiyi-mianbao', to: '/jiyi-mianbao/' },
  { from: '/zh/jiyi-mianbao/', to: '/jiyi-mianbao/' },
  { from: '/en/jiyi-mianbao', to: '/jiyi-mianbao/' },
  { from: '/en/jiyi-mianbao/', to: '/jiyi-mianbao/' },
];

const aliasTo = new Map(productAliases.map((alias) => [alias.from, alias.to]));

/** Redirect target for a guessed product path, or null when the request should be served as-is. */
export function productAliasLocation(pathname: string): string | null {
  return aliasTo.get(pathname) ?? null;
}

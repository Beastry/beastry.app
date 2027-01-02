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

  // /agentkey/ is the Chinese page and /agentkey/en/ the English one, and so on for the works below.
  // Keep it that way round: browsers have cached /zh/agentkey -> /agentkey/ as permanent.
  // LetterBee is not in this list. /zh/letterbee and /en/letterbee are the intro.
  // /letterbee/ is the live app on the custom domain and must not be the target.
  { from: '/zh/mimbird', to: '/mimbird/' },
  { from: '/zh/mimbird/', to: '/mimbird/' },
  { from: '/en/mimbird', to: '/mimbird/en/' },
  { from: '/en/mimbird/', to: '/mimbird/en/' },
  { from: '/zh/agentkey', to: '/agentkey/' },
  { from: '/zh/agentkey/', to: '/agentkey/' },
  { from: '/en/agentkey', to: '/agentkey/en/' },
  { from: '/en/agentkey/', to: '/agentkey/en/' },
  { from: '/zh/splatty', to: '/splatty/' },
  { from: '/zh/splatty/', to: '/splatty/' },
  { from: '/en/splatty', to: '/splatty/en/' },
  { from: '/en/splatty/', to: '/splatty/en/' },
  { from: '/zh/clipboard', to: '/clipboard/' },
  { from: '/zh/clipboard/', to: '/clipboard/' },
  { from: '/en/clipboard', to: '/clipboard/en/' },
  { from: '/en/clipboard/', to: '/clipboard/en/' },
  { from: '/zh/pdf-reader', to: '/pdf-reader/' },
  { from: '/zh/pdf-reader/', to: '/pdf-reader/' },
  { from: '/en/pdf-reader', to: '/pdf-reader/en/' },
  { from: '/en/pdf-reader/', to: '/pdf-reader/en/' },
  { from: '/zh/jiyi-mianbao', to: '/jiyi-mianbao/' },
  { from: '/zh/jiyi-mianbao/', to: '/jiyi-mianbao/' },
  { from: '/en/jiyi-mianbao', to: '/jiyi-mianbao/en/' },
  { from: '/en/jiyi-mianbao/', to: '/jiyi-mianbao/en/' },
];

const aliasTo = new Map(productAliases.map((alias) => [alias.from, alias.to]));

/** Redirect target for a guessed product path, or null when the request should be served as-is. */
export function productAliasLocation(pathname: string): string | null {
  return aliasTo.get(pathname) ?? null;
}

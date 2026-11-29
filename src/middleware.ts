import { defineMiddleware } from 'astro:middleware';
import { htmlLang, langOfPath } from './i18n';
import { keepLanguage } from './lib/keep-language';

/** Publish each /zh/… and /en/… page with only its own language (see `src/i18n.ts`). */
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const lang = langOfPath(context.url.pathname);
  const type = response.headers.get('content-type') ?? '';
  if (!lang || !type.includes('text/html')) return response;
  const html = await response.text();
  return new Response(keepLanguage(html, lang === 'en' ? htmlLang.zh : htmlLang.en), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
});

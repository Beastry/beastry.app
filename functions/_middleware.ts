import { languageRedirect } from '../src/lib/negotiate.ts';

/**
 * Cloudflare Pages cannot read `Accept-Language` from `public/_redirects`.
 * This runs only for routes listed in `public/_routes.json` (copied into `dist`).
 * Every other path, including product sites and `/llms.txt`, is not invoked.
 * Paths that are invoked but not negotiable fall through to the static asset.
 */
interface PagesContext {
  request: Request;
  next: () => Promise<Response> | Response;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const redirect = languageRedirect(context.request);
  if (redirect) return redirect;
  return context.next();
}

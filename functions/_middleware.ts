import { languageRedirect } from '../src/lib/negotiate.ts';

/**
 * Cloudflare Pages cannot read `Accept-Language` from `public/_redirects`.
 * This runs for every path listed in `public/_routes.json` (copied into `dist`),
 * including `/download/stow`, `/download/mijiabar`, and `/download/octoshot`.
 * Those are not a language choice: this returns null and the download function runs.
 * Every other path, including product sites and `/llms.txt`, is not invoked.
 * Paths that are invoked but not negotiable fall through to the next function or asset.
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

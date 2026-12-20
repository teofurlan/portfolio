/**
 * Worker entry.
 *
 * Every page stays prerendered and served as a static asset. wrangler.jsonc sets
 * `assets.run_worker_first` to `/` only, so only the home page reaches this Worker;
 * everything else (deep links, assets, `/es/`) is served by the asset layer without running code.
 *
 * GET/HEAD `/` with a Spanish preference (valid `lang=es` cookie, or no valid cookie and
 * Accept-Language preferring Spanish) → 302 to `/es/`. Otherwise the English home is fetched
 * from the assets binding (200). Both responses carry `Vary: Accept-Language, Cookie`;
 * the redirect is `Cache-Control: private, no-store`. Logic is the pure, tested `shouldRedirectHome`.
 */
import { shouldRedirectHome } from '../lib/lang';
import type { Env } from './types';

const VARY = 'Accept-Language, Cookie';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const target = shouldRedirectHome(request);
    if (target) {
      return new Response(null, {
        status: 302,
        headers: { Location: target.toString(), Vary: VARY, 'Cache-Control': 'private, no-store' },
      });
    }
    const asset = await env.ASSETS.fetch(request);
    const response = new Response(asset.body, asset);
    if (new URL(request.url).pathname === '/') response.headers.set('Vary', VARY);
    return response;
  },
};

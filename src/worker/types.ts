/** Minimal structural binding (no @cloudflare/workers-types in this repo; see wrangler.jsonc). */
export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

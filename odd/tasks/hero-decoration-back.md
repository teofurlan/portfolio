# Daily AI decoration back on the hero card

## Objective
Bring the daily AI-generated decoration back on the back of the hero flip card, behind the current
portrait, and remove the 2004 childhood photo from the card back (it now lives in the home About
timeline). Also ship the pre-LinkedIn copy polish already done on this branch.

## Why
Teo asked (2026-12-20): "con el dorso del giro quiero que saques directamente la imagen de cuando era
chico y pongas la decoración de vuelta". PR #12 (`69955f9`) removed the decoration the same day; its
parent `69955f9^` is exactly the wanted hero state (portrait front, decoration back).

## Scope
- Revert the decoration removal of `69955f9`: `src/lib/decoration`, `src/worker/*` decoration code,
  `/decoration/` and `/es/decoracion/`, `scripts/decoration`, `roughjs`, i18n strings, CSS, colophon
  text, `astro.config.mjs` `remoteBindings: false`, `wrangler.jsonc` AI + KV + cron + `run_worker_first`.
- Keep every later change: hero line (`9e6a99e`), portrait OG cards (`f75229e`), docs (`bfc6013`),
  AI section without exams (`167748d`), and T0 copy changes (`6b2d52e`, 2004 photo in About).
- The 2004 photo must not be on the hero back.
- Out of scope (remote, done by Teo's browser session): create the production `DECORATION` KV in the
  teofurlan.com account, Always Use HTTPS, www to apex redirect rule.

## Constraints
- TDD: off (no project or session configuration enables it; same as previous features). Checks:
  `pnpm check`, `pnpm test`, `pnpm build`.
- Delivery strategy: exception-ok. Forecast about 3,500 authored lines, almost all a revert of code
  already reviewed and deployed in PR #5/#6; splitting a revert would be artificial.
- RDD: clone-local off (`gentle-ai review mode status`), no native review.
- Deploy happens only through CI on merge to `main`. The PR must not merge until `wrangler.jsonc`
  has the new production KV id.

## Tasks
- [x] T0 Index copy, About photo, no "pending review" (inline; mechanical copy edits). Commit `6b2d52e`.
- [x] T1 Revert the decoration removal on top of current `main` changes (delegated writer; writer
      trigger: 2+ non-trivial files and conflict resolution across 4+ files). KV id set to the
      placeholder `PENDING_PRODUCTION_KV_ID`. Commit `909af82`.
- [x] T2 Set the new production KV id in `wrangler.jsonc` (inline; needs the id from Teo's browser session).
      Id `380020cfcc9845bb9f17531fb276b847` (Teo, 2026-12-20); `pnpm build` OK and the built
      `wrangler.json` carries it.
- [ ] T3 After merge and deploy: verify `/`, `/es/`, `/decoration/`, `/es/decoracion/` (inline).

## Acceptance criteria
- Home EN/ES: portrait in front; back shows the decoration (static fallback drawing until the first
  cron run), no 2004 photo on the back; About timeline still shows the 2004 photo.
- `/decoration/` and `/es/decoracion/` build and are in the routes again.
- `wrangler.jsonc`: `ai` binding, `DECORATION` KV, cron `0 6 * * *`, `run_worker_first` covers
  `/`, `/es/`, `/decoration/`, `/es/decoracion/`.
- `pnpm check` 0 errors; `pnpm test` passes (except `scripts/lib/redact.test.ts`, known local-only failure);
  credential-free `pnpm build` OK.

## Progress
- T0 done: `pnpm test` 213/213, `pnpm check` 0 errors, `pnpm build` 23 pages; built HTML checked.
- T1 done (writer, `git revert --no-commit 69955f9`): conflicts only in `PLAN.md` and
  `content/i18n/es/site.json`, later changes kept. Writer: `pnpm check` 0 errors, `pnpm test` 364/364,
  `pnpm build` 25 pages; built `wrangler.json` has AI, DECORATION, ASSETS, cron `0 6 * * *`; built
  `/` and `/es/` have `data-piece-svg` in the hero back and the 2004 image only in the About timeline.
  Parent spot check: `pnpm test` 364/364, `pnpm check` 0 errors; no `textOnly`, no "pendiente de revisión".
- Cloudflare prompt handed to Teo for his browser session (Always Use HTTPS, www to apex 301,
  `DECORATION` KV in the teofurlan.com account).

- Cloudflare changes live (curl 2026-12-20): `http://teofurlan.com/` 301 to `https://teofurlan.com/`;
  `https://www.teofurlan.com/about/?x=1` 301 to `https://teofurlan.com/about/?x=1`;
  `http://www.teofurlan.com/` 301 to `https://teofurlan.com/`.

## Next step
Teo merges the PR; then T3 checks `/`, `/es/`, `/decoration/`, `/es/decoracion/` after the deploy.

## Log
- 2026-12-20: Teo: "yo nací en el 2003, no en el 2004, así que empezaron en el 2003". Chose "photo stays
  in 2004, add a 2003 birth entry". Timeline starts with 2003 "Born." / "Nací.", rail and About
  description say 2003. `pnpm test` 364/364, `pnpm check` 0 errors, build 25 pages. Commit `111f2ef`.
- PR #13 opened: https://github.com/teofurlan/portfolio/pull/13

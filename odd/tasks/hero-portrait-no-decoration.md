# Hero portrait and removal of the AI decoration

## Objective
Show Teo's current portrait in the home hero, put the 2004 childhood photo on the back of the
hero flip card, remove the daily AI-generated decoration feature entirely, and give the hero a
new software-focused title line.

## Why
The old hero line ("From a kid at a keyboard...") and the hero photo told the 2004 story. With a
current portrait in front, the line no longer fits. Teo no longer wants the AI decoration on the site.

## Scope
- Hero front: `media/photos/2026_portrait_01.jpg` (square crop of the 2048x1365 original, LinkedIn framing).
- Hero back: the 2004 photo with its caption; the timeline on the home goes back to text only.
- Remove: Worker decoration code (KV, Workers AI, cron), `/decoration/` and `/es/decoracion/`,
  `src/lib/decoration`, `scripts/decoration`, `roughjs`, related i18n strings, CSS, colophon text and docs.
- Keep: the Worker for the `/` language redirect.
- Out of scope: deleting the KV namespace in the Cloudflare account (remote; Teo's decision).

## Constraints
- TDD: off (no project or session configuration enables it). Checks: `pnpm check`, `pnpm test`.
- Delivery strategy: ask-on-risk. Forecast: about 2,500 authored lines, almost all deletions.

## Tasks
- [x] T1 Portrait as the hero photo (inline; one understood change). Commit `59c0e61`.
- [x] T2 2004 photo on the hero back and full removal of the AI decoration (delegated writer;
      writer trigger: 2+ non-trivial files, 4+ files to understand). Commit `69955f9`.
- [x] T3 Hero line: "Software developer and Systems Engineering student." /
      "Desarrollador de software y estudiante de Ingeniería en Sistemas." (inline; two JSON strings).

## Acceptance criteria
- Home EN/ES: portrait in front, 2004 photo on the back, flip works with and without JS.
- No reference to decoration, KV, AI binding, cron or roughjs remains in src, scripts, config or package.json.
- `pnpm check` 0 errors; `pnpm test` passes except failures proven to exist on the base.

## Progress
- T1, T2, T3 done. Dev server: http://127.0.0.1:4321/ shows the new line, both hero photos, no `data-piece`;
  `/decoration/` returns 404.
- T2 checks (writer): `pnpm check` 0 errors; `pnpm test` 212 passed, 1 failed; `astro build` OK (23 pages,
  `run_worker_first: ["/"]`, no triggers).
- The remaining failure, `scripts/lib/redact.test.ts`, is pre-existing: `scripts/lib`, `scripts/redact.ts`
  and `inputs/` are unchanged against `main`.
- The writer also deleted the untracked, gitignored `trials/` folder and `scripts/decoration/.wrangler` state
  (decoration trial output).
- Review (RDD): not run in this session.

- T4 OG cards: the photo in `public/og.png` and `public/og-es.png` replaced by the portrait (same frame,
  caption removed), cropped from the 2048x1365 original with a one-off Pillow script.

- PR #12 opened (Teo's request). CodeRabbit (triggered by hand, the repo is under its 10-star limit) found one
  minor issue: the PLAN.md KV note implied deleting before deploy; qualified to "only after a successful
  production deploy". CI (check, test, build) green, including `redact.test.ts` (the local failure is environmental).
- KV: the local wrangler session (account `d902c153…`) only had an old `DECORATION` namespace
  (`9ccad151…`, unbound since `a840630`); deleted with Teo's approval on 2026-12-18. The production
  namespace (`d4f45030…`) lives in the teofurlan.com account, which the local session cannot see.

## Follow-ups (not authorized yet)
- Delete the production `DECORATION` KV namespace (`d4f45030…`) after PR #12 is merged and deployed
  (dashboard of the teofurlan.com account, or `wrangler login` with that account).
- Visual check of the flip card on mobile (200 px card).

## Next step
Teo merges PR #12; after the deploy, delete the production `DECORATION` KV namespace.

# PLAN — teofurlan.com

Resume point for any agent. Read `BRIEF.md` first, then this file. Update it
after every task (status + commit). Phases stop at their **Gate** until Teo
decides. Per-phase ODD specs live in `odd/tasks/`.

**Current state:** P3–P4 merged to `main` (PRs #1–#4) and deployed. Featured: Socra, MTDS, Pricor; bloobert listed. Waiting on
Teo: Spanish review, certificates, media. P5 (daily decoration, `odd/tasks/p5-decoration.md`) merged via PR #5 (`093cfaf`), was later removed (PR #12, hero back = 2004 photo), and was restored on 2026-12-20 (branch `teofurlan/hero-decoration-back`, `odd/tasks/hero-decoration-back.md`); the production `DECORATION` KV namespace was deleted, so a new one must be created in the `teofurlan.com` account and its ID set in `wrangler.jsonc` (currently `PENDING_PRODUCTION_KV_ID`) before merging. Next: P6.

## Environment notes

- Astro 7 needs Node `>=22.23.4`. The global Node was upgraded to 22.23.4 on
  2026-11-11; plain `pnpm` works.
- Research of sibling repos (read-only) lives in `odd/evidence/<slug>.md`;
  case studies cite it. Sibling repos are never modified.
- pnpm 11 enforces a minimum release age: do not add `minimumReleaseAgeExclude`
  entries to bypass it. Build scripts allowed: `esbuild`, `workerd`, `sharp`
  (`pnpm-workspace.yaml`).
- Wrangler runs as `pnpm wrangler …`. `pnpm wrangler deploy --dry-run` works
  after `pnpm build`. **Ask Teo before any real deploy or DNS change.**

## Architecture (as built)

- `astro.config.mjs`: `output: 'static'`, `@astrojs/cloudflare` adapter with
  `imageService: 'compile'` (Sharp at build, strips metadata), `session: false`.
- `wrangler.jsonc`: Worker `teofurlan`, entry
  `@astrojs/cloudflare/entrypoints/server`. Astro writes the deploy config to
  `dist/client/wrangler.json`. P5 adds cron, Workers AI and KV here.
- Content model (`src/content.config.ts`):
  - `projects` ← `content/projects/<slug>.md`. `status` alone publishes/hides
    (`src/lib/projects.ts`, tested). Media paths are relative to the `.md` file
    (`../../media/projects/<slug>/…`); images go through the image pipeline,
    videos are a separate `kind: video` entry.
  - `writing` ← `content/writing.json` (DEV posts; currently `[]`).
  - Resume: `content/resume.json` validated by `src/lib/resume.ts` (JSON
    Resume subset; `basics` is strict so a `phone` key fails the build, tested).
- Site links: `src/data/site.ts` (single source for hero + footer).
- **i18n** (P3.5, `odd/tasks/p3b-i18n.md`): Astro i18n, English unprefixed, Spanish under
  `/es/` with Spanish slugs (`src/i18n/routes.ts`). UI strings in `src/i18n/ui.ts`, page copy in
  `content/i18n/{en,es}/site.json`, Spanish case studies in `content/projects-es/` (translated
  fields only), Spanish resume overlay `content/resume.es.json` (re-validated, no phone). Shared
  page markup in `src/components/pages/`. "Resume" at `/resume/` (EN; `/cv/` 301s there), "CV" at
  `/es/cv/`.
- **Language redirect:** all pages are prerendered; only `/` runs code (`assets.run_worker_first:
  ["/"]`, `src/worker/entry.ts`, pure rule in `src/lib/lang.ts`, tested). A `lang` cookie (set by
  the EN/ES switch) wins; otherwise Spanish wins only if Accept-Language prefers it → 302 to
  `/es/`. Both responses send `Vary: Accept-Language, Cookie`. Deep links never redirect.
  The adapter emits an assets-only config for static output, so the `workerEntry` integration in
  `astro.config.mjs` adds `main` + the `ASSETS` binding to `dist/client/wrangler.json` after each
  build. **Deploy only right after `pnpm build`** (and delete `dist/client/.wrangler/` if
  `wrangler dev` ran). Unknown URLs serve the root `404.html` (`not_found_handling`), which has
  an English and a Spanish line.
- Pages: `/`, `/work/[slug]/`, `/build-session/`, `/how-i-work/`, `/writing/`,
  `/about/`, `/cv/`, `/colophon/`, `/decoration/`, `404`. All are unstyled
  stubs until P2/P3.

## Phases

### P0 — Scaffold ✅

| Task | Status | Commit |
|---|---|---|
| git init, `.gitattributes`, commit brief/inputs/media (photo checked: no EXIF) | done | `0fa356c` |
| Astro 7 + Cloudflare adapter + Wrangler dev dep, `wrangler.jsonc`, README/.gitignore merged | done | `dc568a7` |
| Content model: projects, writing, resume schema + tests (status rule, phone refusal) | done | `feebd33` |
| Base layout + empty pages for every IA section | done | `76e2f40` |
| `PLAN.md` | done | this commit |

### P1 — Content · **Gate:** Teo reviews facts and statuses

| Task | Status | Commit |
|---|---|---|
| `content/resume.json` from `resume.tex` (no phone, GitHub added) + 5-item timeline + photo caption "2004. Where it started." | done | `4581853` |
| `content/writing.json`: 4 DEV posts, checked against the DEV API | done | `5f3dd6f` |
| Hidden stubs from verified sources: emprender (CV), pricor and dogear (DEV posts) | done | `6e35c8b` |
| Research evidence for socra, mtds, bloobert (`odd/evidence/`) | done | `a467b07` |
| Featured case studies: mtds (1), socra (2), bloobert (3), `TODO(owner)` gaps, DRAFT "What I'd change" | done | `e32d8dc` |
| Gate answers applied: CV wording for MTDS (repo out of date), team-wide ownership, Socra/bloobert solo, repo links removed (repos private), order Socra 1, MTDS 2, bloobert 3 | done | see git log |
| Alethea and UAP analyzer | dropped for now (Teo, 2026-11-11) | |
| Certificates (3–5) in `resume.json` | blocked: Teo | |

### P2 — Design directions · **Gate:** Teo picks one

| Task | Status | Commit |
|---|---|---|
| Gate answers: Socra repo public and linked, English-first reason, congress dropped | done | `c31c199` |
| Self-hosted gentle-ai badge (`src/assets/badges/`), P2 spec `odd/tasks/p2-design.md` | done | `42f7655` |
| 3 artboards: 01 drafting sheet, 02 lab notebook, 03 two legs (`design/portfolio-directions/`) | done | `b1c02f1` |
| Round 2 (Teo: 01 gave the arm too much weight; 02/03 too simple; wants scroll interaction): 04 drawing set, 05 exploded view, 06 signal path | done | `99ee9fe` |
| Round 3 (Teo: too bright/washed out; combine 04 + 05; themes follow system + toggle): 07 cover-and-sheets, 08 exploded-index | done | `d7faec6` |
| Teo kept only 07 and 08; removed 01–06 | done | `6c717b2` |
| Scroll effects fixed (they ran but finished off-screen; now script-driven, measured with CDP) and interactive drafting grid added to 07 and 08 | done | `fe76a11` |
| Teo picks a direction: **08 Exploded index** | done (gate passed) | |
| impeccable polish of 08 | done | see git log |

### P3 — Layout + all sections ✅ (branch `p3-layout`, spec `odd/tasks/p3-layout.md`)

| Task | Status | Commit |
|---|---|---|
| Shell from artboard 08: tokens, themes, drafting grid, header/footer, IBM Plex Sans/Mono self-hosted, `@astrojs/rss` | done | `203d69f` |
| Hero (DRAFT line until Teo rewrites), featured sheets with FIG 1.1–1.3, case-study pages, media gallery, Hardware filter rule (hidden until ≥ 2 hardware projects; tested) | done | `c88e4d3` |
| How I work with AI essay (DRAFT) + FIG 3.1; Writing + `/rss.xml`; About + timeline + 2004 photo; CV from `resume.json` + `#contact`; colophon | done | `1b34b63` |
| Verify (all pages × 390/1280 px × themes × JS on/off/reduced motion) + a11y fixes | done | `147272b` |
| Lighthouse | moved to P6 | |

### P3.5 — Spanish version ✅ (spec `odd/tasks/p3b-i18n.md`)

| Task | Status | Commit |
|---|---|---|
| Rename AI section to "How I build with AI" (`/how-i-build/`); BRIEF §3 made bilingual | done | `396b914`, `adcd290` |
| i18n foundation, dictionaries, route map, EN/ES switch, Resume (EN) / CV (ES) | done | `5de6005` |
| Automatic redirect on `/` with cookie override (Workers) | done | `6ff0b92` |
| Spanish pages and translated content (BORRADOR) | done | `ef7d2b6` |
| Verify both languages + fixes (404 page served, rail label) | done | `ee46e71` |

### P3.6 — Review round 1 (spec `odd/tasks/p3c-feedback.md`)

| Task | Status | Commit |
|---|---|---|
| Hero line + photo, "Projects" naming and URLs (`/projects/`, `/es/proyectos/`, old paths 301), MTDS name, EmprendER wording, hardware leg, same section buttons, agent-neutral Socra | done | `f73dc13` |
| Pricor research (read-only, `odd/evidence/pricor.md`) | done | `2a9e422` |
| Pricor featured case study EN+ES + FIG 1.3; bloobert `listed` under "More projects" | done | `0d78f5e` |
| Footer pinned to the bottom; PDF links hidden until phone-free files exist (`site.links.pdf`) | done | `8100e09` |
| Phone-free Resume (EN, `/resume.pdf`) and CV (ES, `/es/cv.pdf`) PDFs | done | `0b350a1` |
| Rail progress line follows sections; Pricor "What I'd change" moved to `odd/notes/` | done | `6166296` |
| Browser verification of P3.6 | pending: verifier unavailable | |

### P3.7 — Review round 2 (spec `odd/tasks/p3d-review2.md`)

| Task | Status | Commit |
|---|---|---|
| Mobile/tablet header rows (no single-button rows), swipeable phone nav | done | `7a27f26` |
| Footer badge removed; tags/stack as keyword labels; styled case-study tables | done | `ae7ff17` |
| Personal first-person tone EN+ES; Spanish in voseo | done | `8d94979` |
| Teo checks the tone sentences listed in the spec log (L9) | waiting on Teo | |

### P4 — Session replay · **Gate:** Teo reviews redacted transcript

| Task | Status | Commit |
|---|---|---|
| Copy build-session JSONL into `transcripts/raw/` (git-ignored) | done | `04102b0` |
| `scripts/redact.ts` + tests (must catch secrets; fails build) | done | `04102b0` |
| Chapters/highlights curation, two-way translation precompute | done (translations uncommitted until gate) | `586df59` |
| Player island (autoplay, pause → browsable transcript, reduced-motion) | done | see `odd/tasks/p4-replay.md` |
| Favicon (T_ prompt) | done | `77beac6` |
| **Gate:** Teo approves publishing `transcripts/public/` | done | `0eec329` |
| Native review of the redaction pipeline | not done: reviewer tooling failed (L26); Teo accepted the independent verification (L27) | |

### P5 — Daily decoration ✅ (branch `p5-decoration`, spec `odd/tasks/p5-decoration.md`; removed in PR #12, restored 2026-12-20 on branch `teofurlan/hero-decoration-back`)

| Task | Status | Commit |
|---|---|---|
| Confirm Workers AI free limits/models (`gemma-4-26b-a4b-it`); trials, motif renderers + `roughjs` marker stroke; cron + KV + validator + tests | done | `14e4558`, `ffa81e7`, `14af592`, `fb1eb95`, `2c6130a` |
| Worker `HTMLRewriter` insertion, provenance, `/decoration/` & `/es/decoracion/` archive, static fallback, CI build fix (`remoteBindings: false`) | done | `3eb9bec`, `bf99662` |

### P6 — Ship · **Gate:** Teo approves publishing

| Task | Status | Commit |
|---|---|---|
| Replay contrast/ARIA/focus polish, OG card (`public/og.png`), `robots.txt`, bilingual `sitemap.xml`, Socra DEV post | done (branch `p6-polish`) | `bbc546b`, `4d9f653` |
| Lighthouse ≥ 95 mobile, a11y pass, no-JS check | in progress: local build `/` perf 97–99, `/es/` perf 90 (single run, ±5 noise), a11y/SEO/best-practices 100; PageSpeed Insights run and manual scroll check (rail, anchors) pending; no-JS check pending | `8b2223e`, `0cb4368` |
| Public CV PDF (no phone, GitHub added) | done | `0b350a1` |
| Deploy to workers.dev, then connect teofurlan.com | done (PRs #1–#6) | `093cfaf`, `daf5d00` |

## Open questions for Teo (P1 gate)

Answered 2026-11-11: MTDS repo is out of date (CV wins); MTDS built as a team
with no task split; Socra and bloobert solo; repos private (no repo links);
order Socra, MTDS, bloobert; Alethea/UAP left out.

Still open:

- **Socra:** blind A/B voice test result (optional).
- **Private repos:** recruiters check repo/README; consider publishing one
  repo or a public README later (BRIEF §2).
- **Timeline** (`meta.timeline`) and every CV entry in `resume.json`: confirm.
- **Certificates:** which 3–5, with verification links (CV has none).
- **Media:** copy chosen files into `media/projects/<slug>/` (candidates in
  each case study's source comment).
- Hero positioning line (drafts come in P3; his text wins).

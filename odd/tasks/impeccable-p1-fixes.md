# Impeccable P1 Portfolio Improvements

Branch: `teofurlan/portfolio-impeccable-critique-review` · Baseline: `vitest` 213/213 passed, `astro check` 0 errors, critique baseline `15/28` (54%, `.impeccable/critique/2026-12-20T22-14-40Z__src.md`).
Route: inline across all 5 sequenced steps (shared `src/styles/global.css` and `content/i18n/*/site.json` edit surfaces; no Writer trigger).

## Specs

- **S1 (`$impeccable layout` — Hero above-the-fold & Hardware positioning):** Remove `table.parts` from the homepage hero (`Home.astro`), restructure `.herotop` on desktop so `h1`, `.heroline`, `.where`, and `.legs` sit cleanly beside the portrait card with no ~250px empty beige void and pull `1 Projects` up into/near the first viewport, and update `home.legs[1]` (EN & ES) to name the `MTDS` surgical robot arm and electromechanical foundation truthfully.
- **S2 (`$impeccable adapt` — Mobile `390×844` header, rail & touch targets):** Compress the mobile header (`≤640px`) from 4 rows (`197px`) to ≤2 rows (`≤98px`) with a progressive-enhancement Contact disclosure (`≥44px` tap targets, one tap away on every page, no-JS fallback intact), hide the redundant unlabeled `(1)–(5)` sticky rail on phones (`≤640px`) while showing short visible labels on tablet (`641px–999px`), add scroll-aware edge fades to `.mainnav`, and raise mobile interactive targets in header/hero (`flip ↻`, brand, theme, lang, nav, contact links) to WCAG-compliant touch comfort.
- **S3 (`$impeccable harden` — `/build-session/` & `/es/como-se-construyo/`):** Fix `.bs-meta` to an explicit symmetric grid (`3×2` desktop, `2×3` mobile) with no empty `--hair` slab; hoist the player above a collapsible `<details class="bs-toc">` chapter list and trigger autoplay via `IntersectionObserver` only when visible; replace colliding absolute scrubber buttons with a clean chapter `<select>` + Prev/Next chapter buttons + hardened pointer slider (`pointerId`/`pointercancel`/`lostpointercapture`); add an explicit `Full transcript` / `Replay mode` toggle button in `.rp-bar` and remove hair-trigger `touchstart`/`wheel` browse switching; restore native disclosure triangle on `.trd summary`; align EN/ES language descriptions, `Show all translations`, and calm `aria-live` announcements; fix light-mode WCAG AA contrast on `.msg.hl` (`≥4.5:1`) and `.rp-track::before` non-text contrast (`≥3:1`).
- **S4 (`$impeccable bolder` — Differentiated `Fig-pricor.astro` & Home Section #2):** Redraw `Fig-pricor.astro` to depict Pricor's 3-tier confidence cascade (`price list` → `Laya` / `Gemma` / `you` → `engine` → `catalog`) distinct from `Fig-socra.astro`; amplify Home Section #2 (`#build`) with real build-time replay totals (`sessions`, `turns`, `tool calls`, `files changed`), a verbatim highlighted quote from the session, and a solid primary CTA (`.btn.solid`). Note: `media/projects/` currently has no approved public files in the repo; `<Gallery>` stays verified and ready for user-provided assets.
- **S5 (`$impeccable polish` — Final polish & verification):** Remove dead `.hero` grid CSS (`global.css:132`), add `@media print` reset for scroll-drawn SVGs, add `text-wrap: balance`/`pretty` where appropriate, add `aria-live` status + safe fallback for `Copy email` in `ui.ts`, verify visually across desktop/tablet/mobile & light/dark themes via headless Chromium screenshots, run `impeccable detect --json`, `pnpm check`, `pnpm test`, and `pnpm build`.

## Tasks

- [x] T1 (`S1`, inline) Hero above-the-fold layout, remove `table.parts`, strengthen Hardware leg copy — commit `60a224e`
- [x] T2 (`S2`, inline) Mobile header compaction, tablet/phone rail adaptation, touch targets & nav fades — commit `60a224e`
- [x] T3 (`S3`, inline) Harden `/build-session/` layout, player controls, `IntersectionObserver`, contrast & a11y + unit tests — commit `20e3896`
- [x] T4 (`S4`, inline) Redraw `Fig-pricor.astro` cascade schematic and amplify Home `#build` section with live replay metrics — Slice 3
- [x] T5 (`S5`, inline) Final polish pass, dead CSS cleanup, live visual/detector/build verification — Slice 3

## Log

- **L1 (original request):** "Quiero que recorras la página y utilices /impeccable critique para ver si hay algo que podríamos mejorar en la página de mi portfolio"
- **L2 (prioritization answers):**
  - Priority: "Layout above-the-fold y header mobile (vacío de 250px, triple navegación y 249px de chrome)"
  - Hero direction: "Quitar la tabla Parts List del hero, acercar proyectos al primer pantallazo y nombrar MTDS con firmeza en Hardware"
  - Scope: "Solo los 3 P1 de mayor impacto (Hero/mobile, /build-session/ y media real)"
- **L3 (authorization):** "Ejecuta los pasos todos juntos en ese orden"
- **L4 (evidence):** `media/` contains only `photos/2004_first-computer_01.jpg` and `photos/2026_portrait_01.jpg` (zero files under `media/projects/`). Per `BRIEF.md` and `odd/evidence/mtds.md`, unvetted files from private sibling repos must not be copied without owner approval; S4 completes SVG differentiation + Home `#build` amplification + `<Gallery>` readiness and reports the exact asset slots for Teo to provide.
- **L5 (verification):** Post-change checks: `vitest run` 15 files / 221 passed, `astro check` 0 errors across 88 files, `pnpm build` 23 pages clean (`redact: 5 public transcript(s) clean`). Visual + interactive Chromium CDP checks verified 0 console errors, 0 failed requests, 0 overflow, desktop `#projects` visible at y=523 (<900), mobile header 104px (down from 249px), mobile `Hardware` above fold on EN (741px) & ES (768px), identical front/back flip card width (196px) with 44px bar, all header/contact/replay mobile controls ≥44×44px, `wheel` no longer triggers browse explosion, `Full transcript` toggle + chapter `<select>`/Prev/Next + slider `pointercancel` recovery verified, light `.msg.hl` contrast raised to 5.04:1 (`#a62f08` on `#f3d7c0`), `.rp-track::before` raised to 3.95:1 light / 4.52:1 dark. `impeccable detect --json` reported 0 primary findings on `/`, `/es/`, and `/build-session/` (desktop + mobile).

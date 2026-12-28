# Decisions

Durable architecture decisions with evidence. Baseline measurements: [AUDIT.md](./AUDIT.md). Release history: [../CHANGELOG.md](../CHANGELOG.md). No audit exception is open; `npm audit` is 0 vulnerabilities (2026-12-13).

## Tooling and dependencies

- **npm only.** CI, Vercel and contributors use npm so environments match; no pnpm/bun switch.
- **Node >=22.12**, pinned `.nvmrc`/`engines`, because `--experimental-strip-types` needs a modern Node and Vite 8 peers it.
- **TypeScript 5.9, ESLint 9, Vitest 5.** TypeScript 6/7 is blocked by typescript-eslint's peer range; ESLint 10 by eslint-plugin-react. Revisit when those peers move.
- **Vite 8 / React 19** landed together; sourcemap attribution showed React 19's client as the growth, not duplication. The Monaco/CDN/font stack was removed.
- **Audit gate:** `npm audit` is required in CI and currently returns zero findings. Any future exception needs an owner ticket, an evidence line and an expiry date in this file.

## Bundle, editor and execution

- **CodeMirror 6 replaces Monaco.** The T49 spike chose a hand-picked minimal core (98,389 B gzip) instead of `basic-setup` (262,945 B); the shipped editor core chunk is now 65,616 B gzip. No autocomplete/lint/search we do not ship. Editor chunks stay lazy and the initial budget is a hard CI gate (JS <=120 kB, CSS <=20 kB gzip).
- **Sucrase strips TypeScript** (47,819 B lazy) instead of esbuild-wasm (3.8 MB wasm); checks are output-only, and the copy says so.
- **Pyodide pinned 314.0.8**, copied same-origin by postinstall, loaded lazily in a module worker. There is no CDN path; a failed load is an honest error. Python's runtime is not part of the first page load.
- **PR13 split:** the command palette (2,001 B gzip) and transfer module (1,193 B gzip) load on demand. Initial JS is 87,804 B gzip; growth vs T01's 60,057 B is React 19 + state/profile, while the multi-MB Monaco/CDN/font payload is gone.
- **PR13 CLS fix:** the no-JS static summary is absolutely positioned, so `html[data-app-ready]` hiding it cannot move `#root`. Lighthouse CLS went 1.0 -> 0; mobile performance measured 94-95 on the local production build with Vercel-equivalent compression.
- **PR13 editor scroller:** CodeMirror's `.cm-scroller` gets `tabindex=0`, `role=group` and a label, with a token focus ring. This fixes the 1280px `scrollable-region-focusable` serious axe finding without changing typing behaviour; the 1280x900 state is in the axe matrix.

## Security and deployment

- **CSP** (`vercel.json`): `script-src 'self' blob: 'wasm-unsafe-eval'` only; no `unsafe-eval`. Blob is required for the user-code module worker, wasm-unsafe-eval only for Pyodide's WebAssembly. `style-src 'self' 'unsafe-inline'` is required by CodeMirror and the srcdoc CSS preview; it cannot execute script. Vercel Toolbar is deliberately not allowed.
- **Headers are tested locally** through `scripts/preview-headers.mjs`, which serves `dist/` with the exact `vercel.json` rules and Brotli/gzip compression; Playwright runs behind that server, so every e2e run is a CSP check and Lighthouse sees production-like transfer sizes.
- **No-JS summary** lives outside `#root` and is hidden after mount; it never gets replaced by React. It lists real lesson counts.
- **PR13 workflows:** `weekly.yml` (Monday 06:00 UTC + dispatch) reuses CI and runs the full regression; `production-smoke.yml` (production `deployment_status` + dispatch) resolves the URL from robots -> sitemap, retries 6 x 30s, asserts HTTP 200 plus the static marker, and is report-only. A red scheduled run requires a fixing note in CHANGELOG/DECISIONS.
- **Branch protection:** read via `gh api repos/not-wowmagic/DevStack/branches/main/protection` on 2026-12-13: required checks `["verify","build","e2e","axe","audit"]`, strict, no force pushes/deletions, pull request required. The PR9-era 404 no longer applies.

## State and product behaviour

- **Schema v1:** `devstack.v1` with progress, drafts, xp, awards, badges, streak, theme, consoleOpen, lastLesson, stepChecks, hintsRevealed. Unknown versions are backed up raw then defaulted; malformed values sanitise per field. Additive fields do not bump the version.
- **Completion:** passed = a real check passed; manual = explicit "continue without passing"/CSS edited draft. `completed` is derived from both; percent always uses the full track denominator.
- **Checks:** stdout normalisation (CRLF/CR -> LF, trim line ends, drop trailing blank lines, keep indentation). Equals or contains only; hints never penalise; solution reveal requires confirmation.
- **Gamification:** +10 first passing check, +4 first manual completion, 0 repeats, keyed `lang/lesson`; both first events can apply (14 max). Levels 0/50/120/220/300. Streak is local-calendar days with an injected today, DST-safe; `longest` is retained. Badges append once and never expire. Copy is neutral: missing a day starts a new count, no shame/social pressure.
- **Import/export:** dated `devstack-progress-YYYY-MM-DD.json`; strict version/shape/type validation, 8 MB raw / 5M string caps (above browser storage), unknown keys dropped, `__proto__`/`constructor`/`prototype` anywhere reject the file, no partial apply. Reset clears data and both storage keys but keeps theme and console preferences.
- **Routing:** hash routes, malformed/unknown hash replaces with `#/python/intro` via `replaceState` (no loop); per-track last lesson is remembered.
- **Responsive:** >1023 desktop rail, 900-1023 rail + stacked panes, 768-899 drawer + stacked, <=767 drawer + single Lesson/Code pane. Breakpoint bounds belong to the larger band.
- **A11y:** skip link, landmarks, real controls (no click-only divs), APG palette, focus trap/return in drawer and palette, Escape leaves the editor (WCAG 2.1.2), visible token focus rings, 44px coarse targets. axe matrix: 1440/390, light/dark, plus 1280 editor and profile/check/palette/drawer states; zero critical/serious and no disabled rules.
- **Final verification:** 28/28 runnable solutions pass their real checks, 6/6 CSS previews render markers, 3/3 Java reveals work (`npm run e2e:full-regression`). Mobile Lighthouse (local production build, Brotli): Performance **94-95**, Accessibility 100, Best Practices 100, SEO 100.
- **Manual screen-reader pass (PR14):** the human NVDA/VoiceOver pass is **pending user-side execution**. The checklist and an honest PENDING record live in CONTRIBUTING.md; automation (axe 60 scans, keyboard e2e, full regression) is the only executed coverage. No human pass or completion date is claimed.

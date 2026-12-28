# Changelog

Every pull request, its tickets, merge commit and anything skipped. The baseline audit is [docs/AUDIT.md](docs/AUDIT.md); durable decisions are [docs/DECISIONS.md](docs/DECISIONS.md). `docs/STATUS.md` was folded into this file in PR13 and deleted.

## PR #20 - follow-up hardening (PR14)

- Fixed the two recorded 390px document overflow extremes: `javascript/input` 27px and `typescript/interfaces` 23px hidden vertical overflow. Root cause was the absolutely-positioned `#check-announcer` escaping the mobile main-view scroller; `.check-panel` is now positioned. Horizontal overflow was already 0 before and after (scrollWidth 390 / clientWidth 390). A new e2e assertion covers both axes and both deep links at 390, and the limitation entry is removed.
- Added a practical manual NVDA/VoiceOver checklist to `CONTRIBUTING.md` with an honest PENDING record (automated coverage only: axe + keyboard e2e), and a DECISIONS line that the human pass is user-side.
- Merge SHA: this pull request (#20); see GitHub for the merge commit.

## PR #17 - final polish, docs, proof (T132-T140 + CD5/CD6)

- **T132 bundle:** lazy-loaded the command palette (2,001 B gzip) and the import/export transfer module (1,193 B gzip) off the initial path; initial JS 89,510 -> **87,804 B gzip**, CSS 6,807 -> 6,871 B. Remaining growth vs T01 (60,057 B) is React 19 + the state/profile layer, while the Monaco/CDN/font ship was removed.
- **T133 Lighthouse:** real mobile Lighthouse runs (13.8.0, Playwright Chromium, production build served with Vercel-equivalent Brotli): **Performance 94-95, Accessibility 100, Best Practices 100, SEO 100**. Top issue fixed: CLS 1.0 -> 0 by making the no-JS static summary absolutely positioned so hiding it cannot push `#root`; the local preview server now compresses like Vercel instead of inflating LCP.
- **T134 axe + keyboard + labels:** the 1280px `.cm-scroller` `scrollable-region-focusable` is fixed (labelled, keyboard-reachable scroller) and the 1280x900 long-document state is in the axe matrix (it asserts the scroller actually overflows before scanning). 60 scans = 30 states x 2 device profiles, zero critical/serious. A one-off CDP Accessibility-tree sweep covered 5 states / 148 controls with 0 unnamed; the method is recorded in the PR. Keyboard suite re-run.
- **T135 README:** rewritten to the shipped reality - modes per track (JS run, TS strip-then-run, lazy Pyodide, CSS preview, Java read-only), keyboard shortcuts, local dev, structure, static/local-only storage.
- **T136 docs:** this CHANGELOG replaced `docs/STATUS.md` (deleted); `CONTRIBUTING.md` rewritten for the real gates and required checks; `DECISIONS.md` trimmed to durable ADRs.
- **T137 full regression:** `e2e/full-regression.spec.js` and `npm run e2e:full-regression` - 28/28 runnable solutions pass their real checks, all 6 CSS previews render their markers, all 3 Java reveals work (desktop; 30.8 s in CI, 13.7 s warm locally).
- **T138 screenshots:** 28 final images under `docs/pr13-screenshots/` (1440/390 x light/dark x JS/Python/CSS, profile, palette, check fail/pass), captured viewport-only. Visual review fixed the 390px profile slot (46vh -> 42vh under 900px), hid a closed badge shelf that still added hidden overflow, and contained the absolutely-positioned sr-only CSS guard so CSS lessons no longer add 432px/693px of blank document scroll. A new e2e assertion pins `scrollHeight === innerHeight` at 1440 and 390. No blocking alignment defects (the two remaining 23-27px mobile cases were fixed in PR #20).
- **T139 dependencies + audit:** `npm audit` **0 vulnerabilities**; the audit job is no longer report-only and is a required check. Required checks are now `verify`, `build`, `e2e`, `axe`, `audit` (API evidence in DECISIONS).
- **T140 final report:** the PR body carries the section 14 baseline-vs-final table and the complete PR list.
- **CD5:** `.github/workflows/weekly.yml` - Monday 06:00 UTC + `workflow_dispatch`, reuses the full CI workflow and runs the standalone full regression; a red run writes a fixing-note summary.
- **CD6:** `.github/workflows/production-smoke.yml` - `deployment_status` (production success) + `workflow_dispatch`, resolves the URL from `robots.txt` -> `sitemap.xml`, retries 6 x 30s, asserts HTTP 200 and the T60 static marker, report-only.
- No ticket skipped, no `SKIP_CI_LOCAL` bypass. PR merge SHA: this pull request (#17); see GitHub for the merge commit.

## PR #16 - gamification + local profile (T124-T131)

Merge commit `c5372f1`. XP (+10 first pass, +4 first manual, 0 repeats), levels, local-date streaks, 9 badges, sidebar profile, dated export/import with strict validation, two-step reset. 4 sol-loop rounds. 141 unit tests; 189 e2e + 1 skip; 56 axe scans zero critical/serious. Skipped: none.

## PR #15 - curriculum parity, 37 lessons (T104-T123)

Merge commit `b92c618`. 20 lessons added (JS 5, Python 5, TypeScript 4, CSS 4, Java 2); 28 real-run checks; CSS preview markers; Java reveals; deep links and axe states. 2 sol-loop rounds. Skipped: none.

## PR #14 - auto-checked tasks and hints (T94-T103)

Merge commit `484fbc1`. Real stdout checks through the workers, two hints, solution reveal, honest manual completion, check diff UI. 44 axe scans. Skipped: none.

## PR #13 - accessibility, keyboard and command palette (T85-T93)

Merge commit `0457a7e`. Skip link, landmarks, real console header, step checkboxes, Ctrl/Cmd-K palette, keyboard trap fix, live status, 28 axe scans. The branch-protection PATCH returned HTTP 404 at the time (recorded in DECISIONS); `axe` ran but was not required until PR13. Skipped: none.

## PR #12 - responsive layout and mobile navigation (T77-T84)

Merge commit `684c73d`. Drawer under 900px with focus trap/inert, phone Lesson/Code tabs, static console in the Code pane, 44px coarse-pointer targets, measured breakpoints. Skipped: none.

## PR #11 - design tokens, dark mode, alignment (T67-T76)

Merge commit `783ab44`. Token layer, light/dark palettes, contrast table, focus/hover states, one-h1 hierarchy, 272px rail, 8pt spacing. Skipped: none.

## PR #10 - prerender removal and deploy hardening (T59-T66)

Merge commit `ffd23ea`. Removed prerender/puppeteer/chromium, added the no-JS static summary, CSP/security headers via `vercel.json`, local header server, sitemap/robots. Skipped: none.

## PR #9 - CodeMirror editor, Monaco removal (T49-T58)

Merge commit `2381772`. Lazy CodeMirror 6, per-language loaders, CSS-variable themes, copy/download/reset, audit 2 -> 0, hard bundle budget. Skipped: none.

## PR #8 - honest execution (T35-T48)

Merge commit `f2917a0`. Worker runner, 3s timeout, Sucrase type stripping, pinned Pyodide with same-origin assets, CSS preview iframe, Java read-only mode. Skipped: none.

## PR #7 - state core (T23-T34)

Merge commit `c8aeaa7`. Hash routing, v1 localStorage with safe parsing/backup, honest completion, per-track memory, ranked search. Skipped: none.

## PR #6 - TypeScript and modern dependencies (T11-T22)

Merge commit `85b65e7`. Tickets: TypeScript migration, strict config, Vite 8 / React 19, lazy curriculum split, validator, icons, zero JS under `src/`. Skipped: none.

## PR #5 - baseline, tooling, safety net (T01-T10)

Merge commit `fca906d`. Baseline audit, Prettier/ESLint/Vitest/Playwright, local CI runner, grep gates, branch protection. Skipped: two T01 findings re-measured stale (README counts, shipped-code `eval(` wording), recorded in AUDIT/DECISIONS instead of "fixed".

## Final measurements (T140)

| Metric                          |                                  T01 baseline |                                                       Final (PR #17) |
| ------------------------------- | --------------------------------------------: | -------------------------------------------------------------------: |
| Initial JS gzip                 |                                      60,057 B |                                                             87,804 B |
| Initial CSS gzip                |                                       2,677 B |                                                              6,871 B |
| Editor chunk gzip               |                    none (Monaco CDN multi-MB) |                                        65,616 B lazy CodeMirror core |
| Pyodide                         |                                          none |                       ~12.1 MB same-origin, lazy on first Python run |
| Runtime deps                    |                                             3 |                                                                   13 |
| Dev deps                        |                                             4 |                                                                   18 |
| Source LOC (`src/`, TS/TSX/CSS) |                                         2,118 |                                                                8,420 |
| Shipped CSS LOC (`src/styles/`) |                                           854 |                                                                2,115 |
| Lessons (JS/Py/TS/CSS/Java)     |                                17 (5/7/2/2/1) |                                                     37 (10/12/6/6/3) |
| Unit tests                      |                                   12 + 3 todo |                                                                  141 |
| Playwright                      |                                             6 |          204 collected (200 pass + 4 intentional/desktop-only skips) |
| npm audit                       |         20 vulns (0 crit/16 high/3 mod/1 low) |                                                                    0 |
| Console errors in smoke         |                                             0 |                                                                    0 |
| Axe critical/serious            |                                       not run |                                                    0 across 60 scans |
| CI jobs                         | 4 (verify/build/e2e/audit; audit report-only) |                               5 required: verify/build/e2e/axe/audit |
| Mobile Lighthouse               |                                  not measured | Performance 94-95 / Accessibility 100 / Best Practices 100 / SEO 100 |

The JS growth is React 19 plus the state, checks, profile and gamification layers. It replaced a multi-MB Monaco/CDN/font payload with lazy editor, track and runtime chunks, and both initial budgets remain hard-gated (JS <=120 kB, CSS <=20 kB gzip).

## Skipped and bypass log

- No ticket has been skipped across PR5-PR17.
- The two T01 findings above were stale, not skipped work.
- `SKIP_CI_LOCAL` was never used. If it is, the pre-push hook requires a dated `SKIP_CI_LOCAL=1` justification line in this file.
- Known limitations: Java is read-only (no browser JVM); Python needs the bundled Pyodide runtime and a first-run download; TypeScript checks output only; import validates before applying and is capped; hash routes are not server-indexable beyond the root. The former 390px overflow on `javascript/input` and `typescript/interfaces` is fixed in PR #20.

## PR #21 - code example wrapping at phone width (PR15)

- The lesson "Example" `<pre>` scrolled horizontally when a code line was wider than the phone lesson column (measured at 390: content 401px in a 356px box). A horizontally scrollable `<pre>` with no tab stop is the axe `scrollable-region-focusable` serious violation; production probing found it on `typescript/interfaces`. Fixed by wrapping long lines (`white-space: pre-wrap` + `overflow-wrap: anywhere`) instead of scrolling, so the code stays fully visible at 390 and 1440.
- Axe matrix gains `interfaces 390` (light+dark), taking the suite to 64 scans, and the e2e suite asserts every `.lesson-panel pre` has `scrollWidth <= clientWidth` at 390, so the property is pinned independently of lesson content.
- Trade-off: a wrapped continuation line resumes at column 0 with no hanging-indent cue, so an indented statement can read as a top-level line. Plain CSS cannot hang the indent; the code stays complete and readable, which is the trade accepted here.

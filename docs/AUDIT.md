# Audit — PR1 baseline (T01)

Re-measured 2026-12-13 on `main` @ `2624f26` before any PR1 change. Node v24.19.0, npm 11.17.0.

## Bundle (vite build, gzip via zlib level default)

| File                             |   Bytes | gzip B |
| -------------------------------- | ------: | -----: |
| `dist/index.html`                |     940 |    511 |
| `dist/assets/index-BJs4iJFq.css` |  10,677 |  2,677 |
| `dist/assets/index-CUgxi_ff.js`  | 187,079 | 60,057 |

Single JS chunk (no route/lazy split). Total shipped JS+CSS gzip: 62,734 B.

## LOC per file (lines, split on `\n`)

| File                             |       LOC |
| -------------------------------- | --------: |
| `src/styles/index.css`           |       854 |
| `src/data/curriculum.js`         |       372 |
| `scripts/prerender.mjs`          |       234 |
| `src/components/CodeSandbox.jsx` |       219 |
| `src/App.jsx`                    |       102 |
| `src/components/LessonPanel.jsx` |       102 |
| `src/components/Sidebar.jsx`     |        75 |
| `src/components/TopNav.jsx`      |        76 |
| `src/components/SyntaxTable.jsx` |        36 |
| `index.html`                     |        23 |
| `src/main.jsx`                   |        18 |
| `vite.config.js`                 |         7 |
| **Total**                        | **2,118** |

## Dependencies

- Runtime (3): `@monaco-editor/react`, `react`, `react-dom`.
- Dev (4): `@sparticuz/chromium`, `@vitejs/plugin-react`, `puppeteer-core`, `vite`.
- No `engines`, no `.nvmrc`, no test/lint/format scripts or configs (pre-PR1).

## npm audit (before, `npm audit --json`)

20 vulnerabilities: 0 critical, 16 high, 3 moderate, 1 low.
Fix available non-major (`fixAvailable: true`, no name/version): `@babel/core`,
`baseline-browser-mapping`, `browserslist`, `dompurify`, `monaco-editor`, `nanoid`,
`postcss`, `source-map-js`, `ws`.
Fix only via major: `puppeteer-core` 24→26 (also covers `@puppeteer/browsers`,
`basic-ftp`, `chromium-bidi`, `extract-zip`, `get-uri`, `pac-proxy-agent`,
`proxy-agent`, `zod`), `vite` 5→8 (also `esbuild`). Majors deferred to PR2 (T08).

## Lesson counts per track (imported `src/data/curriculum.js`)

| Track      | Lessons | IDs                                                       |
| ---------- | ------: | --------------------------------------------------------- |
| python     |       7 | intro, variables, functions, loops, lists, dicts, classes |
| javascript |       5 | intro, variables, functions, arrays, objects              |
| typescript |       2 | intro, interfaces                                         |
| java       |       1 | intro                                                     |
| css        |       2 | intro, flexbox                                            |
| **Total**  |  **17** | matches README counts exactly                             |

## §2 findings re-verified (evidence, not assumed)

| #   | Claim                                                            | Verdict                                   | Evidence                                                                                                                                                                                                                                                                                        |
| --- | ---------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | No tests, lint, format tooling                                   | TRUE                                      | `package.json` pre-PR1: only dev/build/prerender/preview scripts; no eslint/prettier/vitest/playwright configs.                                                                                                                                                                                 |
| 2   | Runner fake-runs every language as JS via `new Function`         | TRUE                                      | `src/components/CodeSandbox.jsx:80` `new Function('console','print',executableCode)` for all languages; Python gets only a `#`→`//` comment rewrite (lines 73-77); Java/TS/CSS code is parsed as JS. PR4 scope.                                                                                 |
| 3   | Progress denominator is the search-filtered list                 | TRUE                                      | `App.jsx:73` passes `filteredLessons` as Sidebar `lessons`; `Sidebar.jsx:24` divides by `lessons.length`. Searching shrinks the denominator.                                                                                                                                                    |
| 4   | Final lesson can never be marked complete (100% unreachable)     | TRUE                                      | `App.jsx:48-53` marks complete only inside `if (activeLessonIndex < lessons.length - 1)`; last-lesson button disabled (`LessonPanel.jsx:89`).                                                                                                                                                   |
| 5   | Language switch wipes progress + search                          | TRUE                                      | `App.jsx:36-42` clears `completedLessons` and `searchQuery`.                                                                                                                                                                                                                                    |
| 6   | No persistence (state lost on reload)                            | TRUE                                      | No `localStorage`/`sessionStorage` matches under `src/`; progress is `useState` only (`App.jsx:11`).                                                                                                                                                                                            |
| 7   | Search matches title + heading only, case-insensitive, untrimmed | TRUE                                      | `App.jsx:21-23`.                                                                                                                                                                                                                                                                                |
| 8   | One eager JS chunk; Monaco not lazy                              | TRUE                                      | Build output above: single 187,079 B JS chunk.                                                                                                                                                                                                                                                  |
| 9   | Runtime CDN dependencies exist                                   | TRUE (existing, allowlisted in grep gate) | Google Fonts in `index.html:11-15`; `@monaco-editor/loader` default `vs: https://cdn.jsdelivr.net/npm/monaco-editor@0.55.1/min/vs` (`node_modules/@monaco-editor/loader/lib/es/config/index.js`). `scripts/prerender.mjs:175,179` strips jsDelivr tags for prerender output. No NEW CDN in PR1. |
| 10  | README lesson counts may drift from curriculum                   | STALE / not reproduced                    | Counts above match README (Py7/JS5/TS2/Java1/CSS2). Logged here per T01 instruction; no ticket needed.                                                                                                                                                                                          |
| 11  | CI is build-only                                                 | TRUE                                      | Pre-PR1 `.github/workflows/ci.yml`: single `build` job, `npm ci` + `npm run build`.                                                                                                                                                                                                             |
| 12  | `eval(` in shipped code                                          | STALE as stated                           | No `eval(` under `src/`. Only puppeteer `$eval` in `scripts/prerender.mjs:158,220` (build tooling, not shipped). The shipped-code issue is finding #2 (`new Function`).                                                                                                                         |

## Existing grep-gate allowlist (pre-PR1, not introduced by PR1)

- `src/components/CodeSandbox.jsx` — `new Function` (finding #2; replaced in PR4).
- `index.html` — `fonts.googleapis.com` / `fonts.gstatic.com` (finding #9).
- `scripts/prerender.mjs` — puppeteer `$eval`, jsDelivr strip regexes (not shipped runtime code).

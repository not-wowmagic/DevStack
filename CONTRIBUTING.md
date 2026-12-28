# Contributing

## Setup

Requires Node `>=22.12` (see `engines` and `.nvmrc`). Use npm; CI and Vercel both build with npm.

```bash
npm ci
npm run dev
```

`npm ci` also copies the pinned Pyodide runtime into `public/pyodide/` (gitignored). Without it, Python lessons cannot run locally.

## Before opening a PR

Run the full local gate and paste the real output into the PR body:

```bash
npm run ci:local        # typecheck, lint, unit, audit, curriculum, lesson checks, build, bundle, grep/colour gates, e2e + axe
npm run ci:local:fast   # same without Playwright/axe; this is the pre-push hook
```

Useful focused commands:

```bash
npm test                       # Vitest unit tests
npm run test:e2e               # Playwright desktop + mobile
npm run e2e:full-regression    # all 28 runnable solutions, 6 CSS previews, 3 Java reveals
npm run test:a11y              # axe-core, zero critical/serious
npm run verify:lesson-checks   # real Node/Pyodide execution of every solution and near-miss
npm run check-bundle -- --budget
npm run validate:curriculum
```

The pre-push hook runs `ci:local:fast`. Bypass only with `SKIP_CI_LOCAL=1` **plus** a dated justification line in `CHANGELOG.md` in the same PR (the hook matches `SKIP_CI_LOCAL=1`, the date and the reason; placeholders do not count).

Formatting is Prettier (`npm run format`); staged files are formatted by Husky/lint-staged on commit.

## Tickets and branches

- One branch per PR off the current `origin/main`: `feat/prNN-short-name` (or `fix/...`).
- Name the tickets in commits and the PR body. Keep commits atomic and green at each step.
- Do not rewrite `main`; never force-push it.
- Lessons live in `src/data/<track>.ts`; the validator and real-execution verifier are the source of truth for their shape and checks.

## Merge gate (section 6A)

A PR merges only when its **head SHA** is green and the required checks pass. Required checks on `main` are:

`verify`, `build`, `e2e`, `axe`, `audit`

Branch protection also requires a pull request, dismisses stale approvals, and blocks force pushes and deletion. The API evidence is recorded in `DECISIONS.md`.

`e2e` now includes `e2e/full-regression.spec.js` (desktop), so every PR proves all 28 runnable lesson solutions, all 6 CSS previews and all 3 Java reveals.

## PR body expectations

Use the repository's PR sections:

- **Problem** - what is wrong or missing, with evidence.
- **Change** - what changed and why.
- **Scope** - tickets covered and explicitly not covered.
- **Verification** - real command output, test tables and screenshots where visual.
- **Skills** - the skills used, when the workflow calls for them.
- **Screenshots** - before/after or final evidence; one line explaining why a visual change has none when it doesn't.
- **Metrics delta** - bundle, tests, audit, lesson counts as relevant.
- **Skipped and decisions** - anything skipped with the reason and ADR link; never silently omit a gate.

Production is **https://dev-stack-mocha.vercel.app/**. Preview deployments are protection-gated; the post-merge production probe is the decisive deploy check.

## Manual screen-reader pass (NVDA / VoiceOver)

Run this before tagging a release, on a real browser + screen reader, by the maintainer or a designated reviewer. Automation cannot replace it. Each step should be heard, not just visible.

1. **Skip link:** load the app, press `Tab` once. The screen reader announces a skip link; `Enter` moves focus to the main content.
2. **Landmarks:** navigate by landmarks/regions. Expect one `main` (unnamed by design), a named course `aside` ("Course"), and named lesson navigation and breadcrumb regions. The lesson content should be reachable as the main landmark's content.
3. **Drawer:** at a narrow width open the menu with `#menu-toggle`. It announces as a dialog (`aria-modal`), focus moves inside, `Esc` closes it and announces the collapsed trigger (`aria-expanded="false"`).
4. **Lesson list:** move through the course list; the current lesson exposes `aria-current="page"` and passed/manual state is announced in text, not colour alone.
5. **Editor:** focus the code editor. It announces the language, the editing role and the Escape hint ("Press Escape to leave the editor"). Escape lands on a real control, not the body.
6. **Run:** press Run (or `Ctrl/Cmd-Enter`). The run button state and the concise `role=status` result summary are announced; no full console dump is read as live.
7. **Check:** pass and fail both announce a concise result. On a fail, the expected/actual diff and any missing fragments are reachable by normal reading in the check panel (the diff itself is static text, not a live region).
8. **Hints:** each hint reveal announces the new hint and moves focus to it; hints never penalise.
9. **Palette:** `Ctrl/Cmd-K` opens it, arrows move one step and `Alt+Home`/`Alt+End` jump to the first/last result (plain `Home`/`End` keep moving the text caret), `Enter` opens a lesson, `Esc` closes and focus returns to the invoker. The combobox exposes the active option via `aria-activedescendant`. Confirm the Alt jump works in the browser used for the pass (Safari/WebKit is not in the automated matrix); if the browser navigates home instead, use arrows and note it.
10. **Theme:** the toggle announces the current state and the new state after activation (`aria-pressed`).
11. **Profile:** the XP progressbar announces the level and numeric values (`aria-valuemin/max/now`), and locked badges expose their requirement text.
12. **Reset:** the two-step confirm announces the consequence text before the actions; the safe action is first; cancelling returns focus to the trigger.

**Status: PENDING - an AI agent cannot operate NVDA or VoiceOver. Automated coverage only (axe + keyboard e2e). No human pass or completion date is claimed.**

Automated commands that run today: `npm run test:a11y` (zero critical/serious), `npx playwright test e2e/keyboard.spec.js` (keyboard/focus path), and `npm run e2e:full-regression` (lesson flows).

| Date    | Browser + SR version | Steps passed | Notes                                                                               |
| ------- | -------------------- | ------------ | ----------------------------------------------------------------------------------- |
| PENDING | Not yet run          | None         | Checklist recorded 2026-12-13. Automated coverage only (axe + keyboard e2e); above. |

## Scheduled and production workflows

- `.github/workflows/weekly.yml` runs the full pipeline every Monday 06:00 UTC and on demand, including the standalone full lesson regression.
- `.github/workflows/production-smoke.yml` runs after successful production deployments and on demand: it resolves the URL from `robots.txt` -> `sitemap.xml`, retries for deploy lag, and asserts HTTP 200 plus the static fallback marker. It is report-only.

**Scheduled failures are never ignored.** If a weekly or production-smoke run is red, open a diagnosing-bugs ticket and record the evidence and ticket in `CHANGELOG.md` and `DECISIONS.md` in the next PR. The workflow summary says this too.

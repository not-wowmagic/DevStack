# Contributing

## Development setup

Requires Node >= 20 (see `engines` in `package.json` and `.nvmrc`). Package
manager is npm — do not switch to pnpm/bun; CI and Vercel both build with npm.

```bash
npm ci
npm run dev      # local dev server
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## Before opening a PR (required)

Run the full local CI and only open the PR once it is green — paste the real
output into the PR body:

```bash
npm run ci:local        # lint -> test -> build -> bundle report -> grep gates -> Playwright smoke + axe
npm run ci:local:fast   # same minus Playwright/axe (what the pre-push hook runs)
npm run test:a11y       # axe-core only: zero critical/serious, desktop+mobile, light+dark
```

Notes:

- No typecheck until PR2; `ci:local` substitutes lint-only until then.
- `node scripts/check-bundle.mjs` prints the per-chunk gzip table;
  `--budget` adds budget PASS/FAIL lines (enforcement starts PR5).
- The pre-push hook runs `ci:local:fast`. Bypass is only
  `SKIP_CI_LOCAL=1 git push` **plus** a dated justification line in
  `docs/STATUS.md` in the same PR (`SKIP_CI_LOCAL=1` + date + reason; the
  hook pattern-matches this, placeholder dates do not count).
- Format with `npm run format` (Prettier, config in `.prettierrc.json`).

## Branch protection on `main` (intended)

Attempted via `gh api` in PR1; the verbatim API outcome is recorded in
`docs/DECISIONS.md` and `docs/STATUS.md`. Intended settings:

- Require a pull request before merging; 0 required approvals; dismiss stale approvals.
- Required status checks: `verify`, `build`, `e2e`, `axe`.
- No force pushes (`allow_force_pushes: false`).

Never claim protection is on without API evidence (`gh api
repos/not-wowmagic/DevStack/branches/main/protection` returning 200).

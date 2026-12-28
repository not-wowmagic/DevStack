# DevStack: Learn to Code in Your Browser

Short programming lessons with an editor that runs your code in the page. No account, no install, no server-side execution.

DevStack is for people learning their first language or reviewing the basics. Each lesson explains one idea, shows a worked example, and gives you a task you can check against the real output.

## What you can do

- Follow 37 lessons across Python (12), JavaScript (10), TypeScript (6), CSS (6) and Java (3).
- Edit and run code, or preview CSS, without leaving the page.
- Check runnable lessons against their real output, with two optional hints and a solution.
- Track progress, XP, streaks and badges locally.
- Export and import your progress as a JSON file.
- Search every lesson from the keyboard.

## How each track runs

| Track      | Mode      | What runs                                                                  | What a check means                                            |
| ---------- | --------- | -------------------------------------------------------------------------- | ------------------------------------------------------------- |
| JavaScript | Run       | Your code in a module Web Worker                                           | Real stdout must match the lesson                             |
| TypeScript | Run       | Types are stripped with Sucrase, then the JavaScript runs in the worker    | Output-only; type errors are not graded                       |
| Python     | Run       | Pyodide (Python in WebAssembly), loaded lazily from this site on first run | Real stdout must match the lesson                             |
| CSS        | Preview   | Your CSS applies to a sandboxed preview frame                              | No stdout check; complete manually after changing the draft   |
| Java       | Read-only | Nothing; the lesson is a reading and prediction exercise                   | Reveal the expected answer; no check and no completion record |

Python's runtime is about 12 MB and is not part of the first page load. The first Python run may take a few seconds while it downloads and starts.

## Keyboard

| Keys                   | Action                                               |
| ---------------------- | ---------------------------------------------------- |
| `Ctrl/Cmd-K`           | Open the lesson search palette (not in a text field) |
| `Arrow Up/Down`        | Move through palette results one step                |
| `Alt+Home` / `Alt+End` | Jump to the first / last palette result              |
| `Enter`                | Open the selected lesson                             |
| `Esc`                  | Close the palette or drawer; leave the code editor   |
| `Ctrl/Cmd-Enter`       | Run the current code                                 |
| `Tab` / `Shift-Tab`    | Indent / outdent inside the editor; `Esc` leaves it  |

## How to use it

1. Open the app. Python is selected first.
2. Choose a track at the top, then a lesson on the left.
3. Read the lesson, edit the starter code, and press **Run Code** (or **Preview** for CSS).
4. For runnable tracks, press **Check** to compare your output with the task.
5. Use **Next** when you are ready. Nothing is locked.

Progress, drafts, hints, XP, badges and streaks are saved in your browser's `localStorage` under `devstack.v1`. Nothing is sent to a server. **Export progress** downloads a JSON file; **Import progress** validates and replaces the local profile; **Reset all progress** clears it after a two-step confirmation while keeping your theme and console preferences.

## Local development

Requires Node `>=22.12` (`.nvmrc` and `engines`). Use npm; CI and Vercel build with npm.

```bash
npm ci                 # installs deps and copies the Pyodide runtime to public/pyodide/
npm run dev            # Vite dev server
npm run build          # production build into dist/
npm run preview        # preview the production build
npm run ci:local       # full local gate: typecheck, lint, unit, audit, curriculum, checks, build, bundle, gates, e2e + axe
npm run ci:local:fast  # same without Playwright/axe (pre-push hook)
npm run test:e2e       # Playwright desktop + mobile
npm run e2e:full-regression  # every runnable lesson solution, every CSS preview, every Java reveal (desktop)
npm run test:a11y      # axe-core: zero critical/serious
npm run verify:lesson-checks  # Node/Pyodide execution of every solution and near-miss
```

To serve the built app with the exact `vercel.json` headers (including CSP), run `node scripts/preview-headers.mjs` after `npm run build`; that is also the Playwright `webServer`.

## Project structure

```
src/
  components/   UI shell, lesson panel, sandbox, palette, profile
  data/         schema, per-track lesson modules, badge catalogue
  editor/       lazy CodeMirror wrapper and themes
  lib/          routing, storage, checks, runner, store, search, transfer
  styles/       tokens, themes, base, layout, components
e2e/            Playwright specs, including the full regression
tests/          Vitest unit tests
scripts/        curriculum validator, real-execution verifier, bundle/gate scripts, CI runner
public/         static assets; public/pyodide is generated by postinstall
docs/           audit, decisions, changelogs and evidence screenshots
```

## Reporting problems

Use the Security tab for private vulnerability reports (see [SECURITY.md](SECURITY.md)). For other bugs and ideas, open a GitHub issue with steps to reproduce. See [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License and provenance

MIT licensed (see [LICENSE](LICENSE)). The project was built largely with AI coding agents; review the code and documentation before reusing it in another context.

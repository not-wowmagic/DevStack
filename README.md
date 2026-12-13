# DevStack: Learn to Code in Your Browser

A simple place to learn programming with short lessons and a code editor that runs right in the page.

DevStack is for people teaching themselves to code. You can read a short lesson and try the code at the same time, without installing anything.

## Who It Is For

- People learning their first language
- Students who want extra practice
- Self taught learners who want short, clear examples
- Anyone who wants to review the basics of Python, JavaScript, TypeScript, Java, or CSS

## What You Can Do

- Pick a language and follow lessons in order
- Read a short intro, see a worked example, then try a small task
- Type code in the editor and press Run Code to see what happens right away
- Use search to find a lesson by name
- Track your progress as you finish lessons and move to the next one
- Look up common commands in the quick reference table in each lesson

You do not need to set anything up.

## How To Use It

1. Open the app.
2. Choose your language at the top. Python is selected when you first arrive.
3. Pick a lesson on the left. Start with Lesson 1 if you are new.
4. Read the lesson in the middle of the screen.
5. Type in the editor on the right, then press Run Code.
6. Read the output in the box below the editor. If something is wrong, change your code and run it again.
7. Press Next to go to the next lesson when you are ready.

Tips:

- Start with small changes to the example code before writing from scratch.
- If your code shows no output, check that you included a print or log line.
- Use Reset if you want to start the lesson code over.
- You can clear the output box at any time to keep things tidy.

## What You Will Learn

**Python (12 lessons, good for beginners)**

1. Say hello with print
2. Save info in variables and show it with text
3. Group steps into functions
4. Repeat steps with loops
5. Keep lists of items
6. Keep labeled info with dictionaries
7. Group data and actions with classes
8. Make choices with if and else
9. Clean up text with string methods
10. Build lists with comprehensions
11. Handle errors with try/except
12. Use modules like math

**JavaScript (10 lessons, the language of websites)**

1. Say hello in the browser console
2. Save info with let and const
3. Group steps into functions
4. Keep lists with arrays
5. Group labeled info with objects
6. Make choices with if and else
7. Repeat steps with loops
8. Build text with strings and template literals
9. Handle errors with try/catch
10. Read input from the console panel

**TypeScript (6 lessons, JavaScript with types)**

1. Add simple type labels to your values
2. Describe the shape of your data with interfaces
3. Declare function parameter and return types
4. Combine types with unions and narrow them
5. Type arrays of objects
6. Write a first generic function

**Java (3 lessons, popular for school and large apps)**

1. Learn how a basic program is laid out and how to show text
2. Read variables and their types
3. Predict the output of conditionals and loops

**CSS (6 lessons, for styling pages)**

1. Change colors, fonts, and spacing
2. Line up items on the page with flexbox
3. Store values in CSS variables
4. Lay out two-dimensional grids
5. Adapt a layout with media queries
6. Ease state changes with transitions

Each lesson follows the same pattern: what it is, why it matters, a task to try, steps to follow, an example, starter code, and a short reference list.

## Development

Requires Node >= 20 (see `.nvmrc` / `engines` in `package.json`). We use npm (CI and Vercel parity — no pnpm/bun).

```bash
npm ci
npm run dev        # local dev server
npm run build      # production build
npm test           # unit tests (Vitest)
npm run lint       # ESLint
npm run test:e2e   # Playwright smoke (desktop + mobile)
```

Before opening a pull request, run `npm run ci:local` and only open the PR once it is green (paste the real output in the PR body). `npm run ci:local:fast` skips Playwright and is what the pre-push hook runs. See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## Questions

**Do I need to install anything?**
No. You learn right in your browser.

**Do I need an account?**
No.

**Can I use it on phone or tablet?**
Yes for reading, but a laptop or desktop with a keyboard is best for typing code.

**Is it free for school or self study?**
Yes, under the MIT license. You can use, copy, and share it with credit.

**Where do I report a problem?**
Use the Security tab on the GitHub page for private safety issues. For other ideas or problems, use GitHub Issues. Please be kind and clear, and focus on what can be improved.

---

Disclaimer: AI-Generated Project

    Notice: This project was largely generated using Artificial Intelligence.

    Generation Tooling: Built utilizing autonomous AI agents and generative tools.
    Code & Docs: Codebase structure, functions, and documentation were machine-generated.

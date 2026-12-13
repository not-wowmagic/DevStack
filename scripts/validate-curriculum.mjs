import { pathToFileURL } from 'node:url';

// PR2/T19: structural curriculum validation at the validateCurriculum seam.
// Rules: unique ids per track, non-empty required fields, sequential title
// numbering ("1. ...", "2. ..."), non-empty starterCode/example.
// TODO(PR4/PR10): mode-coherence rules (starter/example actually parses or
// runs in the lesson's language mode) are deliberately NOT asserted here —
// they need the PR4 runner semantics; see docs/DECISIONS.md. Do not add
// fake versions of those rules in this script.

const REQUIRED_CONTENT_FIELDS = ['heading', 'intro', 'concept', 'task', 'example', 'starterCode'];

function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}

function validateCheck(where, lesson, mode, errors) {
    const { check, hints, solution, answer } = lesson;
    if (mode === 'run') {
        if (!check || typeof check !== 'object') {
            errors.push(`${where}: run-mode lesson needs a check`);
        } else {
            const equals = typeof check.expectStdoutEquals === 'string';
            const contains = Array.isArray(check.expectStdoutContains);
            if (equals && contains) {
                errors.push(`${where}: check must use equals OR contains, not both`);
            } else if (!equals && !contains) {
                errors.push(`${where}: check needs expectStdoutEquals or expectStdoutContains`);
            }
            if (equals && check.expectStdoutEquals.trim().length === 0) {
                errors.push(`${where}: expectStdoutEquals is empty`);
            }
            if (contains) {
                if (check.expectStdoutContains.length === 0) {
                    errors.push(`${where}: expectStdoutContains is empty`);
                } else if (check.expectStdoutContains.some(v => !isNonEmptyString(v))) {
                    errors.push(`${where}: expectStdoutContains entries must be non-empty strings`);
                }
            }
            if (check.stdin !== undefined) {
                if (!Array.isArray(check.stdin)) {
                    errors.push(`${where}: check.stdin must be an array`);
                } else if (check.stdin.some(v => typeof v !== 'string')) {
                    errors.push(`${where}: check.stdin entries must be strings`);
                }
            }
        }
        if (!Array.isArray(hints) || hints.length !== 2 || hints.some(h => !isNonEmptyString(h))) {
            errors.push(`${where}: run-mode lesson needs exactly two non-empty hints`);
        }
        if (!isNonEmptyString(solution)) {
            errors.push(`${where}: run-mode lesson needs a runnable solution`);
        }
        if (answer !== undefined) errors.push(`${where}: answer is only for read-only lessons`);
        return;
    }

    if (check !== undefined) errors.push(`${where}: check only allowed for run-mode lessons`);
    if (hints !== undefined) errors.push(`${where}: hints only allowed for run-mode lessons`);
    if (solution !== undefined) errors.push(`${where}: solution only allowed for run-mode lessons`);
    if (mode === 'readonly') {
        if (!isNonEmptyString(answer)) {
            errors.push(`${where}: read-only lesson needs an answer to reveal`);
        }
    } else if (answer !== undefined) {
        errors.push(`${where}: answer only allowed for read-only lessons`);
    }
}

export function validateCurriculum({ languages, curriculum }) {
    const errors = [];
    for (const lang of languages) {
        const track = curriculum?.[lang.id];
        if (!track || !Array.isArray(track.lessons)) {
            errors.push(`${lang.id}: missing track or lessons array`);
            continue;
        }
        if (track.lessons.length === 0) {
            errors.push(`${lang.id}: track has no lessons`);
            continue;
        }
        const seen = new Set();
        track.lessons.forEach((lesson, index) => {
            const where = `${lang.id}/${lesson?.id ?? `#${index}`}`;
            if (!lesson || typeof lesson !== 'object') {
                errors.push(`${lang.id}/#${index}: lesson is not an object`);
                return;
            }
            if (!isNonEmptyString(lesson.id)) errors.push(`${where}: id is empty`);
            if (seen.has(lesson.id)) errors.push(`${where}: duplicate lesson id "${lesson.id}"`);
            seen.add(lesson.id);
            if (!isNonEmptyString(lesson.title)) errors.push(`${where}: title is empty`);
            if (!isNonEmptyString(lesson.icon)) errors.push(`${where}: icon is empty`);
            // PR4 mode coherence: previewHtml present iff preview mode.
            if (lang.mode === 'preview') {
                if (!isNonEmptyString(lesson.previewHtml)) {
                    errors.push(`${where}: previewHtml is required for preview-mode lessons`);
                }
            } else if (lesson.previewHtml !== undefined) {
                errors.push(`${where}: previewHtml only allowed for preview-mode lessons`);
            }

            validateCheck(where, lesson, lang.mode, errors);

            const match = /^(\d+)\.\s/.exec(lesson.title ?? '');
            if (!match || Number(match[1]) !== index + 1) {
                errors.push(
                    `${where}: title numbering must be sequential (expected "${index + 1}.", got "${lesson.title}")`,
                );
            }

            const content = lesson.content;
            if (!content || typeof content !== 'object') {
                errors.push(`${where}: content is missing`);
                return;
            }
            for (const field of REQUIRED_CONTENT_FIELDS) {
                if (!isNonEmptyString(content[field])) {
                    errors.push(`${where}: content.${field} is empty`);
                }
            }
            if (!Array.isArray(content.steps) || content.steps.length === 0) {
                errors.push(`${where}: content.steps must be a non-empty array`);
            } else if (content.steps.some(s => !isNonEmptyString(s))) {
                errors.push(`${where}: content.steps entries must be non-empty`);
            }
            if (!Array.isArray(content.syntaxTable)) {
                errors.push(`${where}: content.syntaxTable must be an array`);
            } else {
                content.syntaxTable.forEach((row, rowIndex) => {
                    if (!isNonEmptyString(row?.syntax) || !isNonEmptyString(row?.description)) {
                        errors.push(
                            `${where}: content.syntaxTable[${rowIndex}] needs non-empty syntax and description`,
                        );
                    }
                });
            }
        });
    }
    return errors;
}

async function main() {
    // Load through the same lazy seam the app uses (PR2/T20 split).
    const { languages, loadLessons } = await import(
        new URL('../src/data/index.ts', import.meta.url).href
    );
    const curriculum = {};
    for (const lang of languages) {
        curriculum[lang.id] = { lessons: await loadLessons(lang.id) };
    }
    const errors = validateCurriculum({ languages, curriculum });
    if (errors.length > 0) {
        console.log(`validate:curriculum FAIL (${errors.length} error(s))`);
        for (const error of errors) console.log(`  ${error}`);
        process.exit(1);
    }
    const total = Object.values(curriculum).reduce((sum, t) => sum + t.lessons.length, 0);
    console.log(
        `validate:curriculum PASS (${languages.length} tracks, ${total} lessons, 0 errors)`,
    );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    await main();
}

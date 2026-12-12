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

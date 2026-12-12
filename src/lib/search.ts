import type { Lesson } from '../data/schema';

// PR3/T30: pure ranked search over one track's lessons.
// Tiers: title (4) > heading (3) > task (2) > rest (1: intro, steps,
// syntaxTable syntax+description). Highest matching tier wins; ties keep
// the track's original order. Empty/whitespace query returns input as-is.

const TIER_TITLE = 4;
const TIER_HEADING = 3;
const TIER_TASK = 2;
const TIER_REST = 1;

function scoreLesson(lesson: Lesson, query: string): number {
    const { content } = lesson;
    if (lesson.title.toLowerCase().includes(query)) return TIER_TITLE;
    if (content.heading.toLowerCase().includes(query)) return TIER_HEADING;
    if (content.task.toLowerCase().includes(query)) return TIER_TASK;
    if (content.intro.toLowerCase().includes(query)) return TIER_REST;
    if (content.steps.some(s => s.toLowerCase().includes(query))) return TIER_REST;
    if (
        content.syntaxTable.some(
            row =>
                row.syntax.toLowerCase().includes(query) ||
                row.description.toLowerCase().includes(query),
        )
    ) {
        return TIER_REST;
    }
    return 0;
}

export function searchLessons(lessons: Lesson[], rawQuery: string): Lesson[] {
    const query = rawQuery.trim().toLowerCase();
    if (!query) return lessons;
    return lessons
        .map((lesson, index) => ({ lesson, index, score: scoreLesson(lesson, query) }))
        .filter(entry => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .map(entry => entry.lesson);
}

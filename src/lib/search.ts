import type { LanguageId, Lesson } from '../data/schema';

// PR3/T30: pure ranked search over one track's lessons.
// PR9/T88: the same ranking extended to a cross-track index for the palette,
// with the matched field reported so results can say where they matched.
// Tiers: title (4) > heading (3) > task (2) > rest (1: intro, steps,
// syntaxTable syntax+description). Highest matching tier wins; ties keep
// the input order. Empty/whitespace query returns input as-is (single track).

const TIER_TITLE = 4;
const TIER_HEADING = 3;
const TIER_TASK = 2;
const TIER_REST = 1;

export type SearchField = 'title' | 'heading' | 'task' | 'intro' | 'steps' | 'syntax';

export interface LessonMatch {
    lesson: Lesson;
    score: number;
    field: SearchField;
}

function matchLesson(lesson: Lesson, query: string): LessonMatch | null {
    const { content } = lesson;
    if (lesson.title.toLowerCase().includes(query)) {
        return { lesson, score: TIER_TITLE, field: 'title' };
    }
    if (content.heading.toLowerCase().includes(query)) {
        return { lesson, score: TIER_HEADING, field: 'heading' };
    }
    if (content.task.toLowerCase().includes(query)) {
        return { lesson, score: TIER_TASK, field: 'task' };
    }
    if (content.intro.toLowerCase().includes(query)) {
        return { lesson, score: TIER_REST, field: 'intro' };
    }
    if (content.steps.some(s => s.toLowerCase().includes(query))) {
        return { lesson, score: TIER_REST, field: 'steps' };
    }
    if (
        content.syntaxTable.some(
            row =>
                row.syntax.toLowerCase().includes(query) ||
                row.description.toLowerCase().includes(query),
        )
    ) {
        return { lesson, score: TIER_REST, field: 'syntax' };
    }
    return null;
}

export function searchLessons(lessons: Lesson[], rawQuery: string): Lesson[] {
    const query = rawQuery.trim().toLowerCase();
    if (!query) return lessons;
    return lessons
        .map((lesson, index) => ({ match: matchLesson(lesson, query), index }))
        .filter((entry): entry is { match: LessonMatch; index: number } => entry.match !== null)
        .sort((a, b) => b.match.score - a.match.score || a.index - b.index)
        .map(entry => entry.match.lesson);
}

/** One flattened entry per lesson across every track. */
export interface TrackIndexEntry {
    langId: LanguageId;
    langLabel: string;
    lesson: Lesson;
}

export interface CrossTrackMatch extends TrackIndexEntry {
    score: number;
    field: SearchField;
}

/**
 * Cross-track ranked search (T88). Same tiers as `searchLessons`; ties keep
 * the track order passed in, then the lesson order within the track.
 */
export function searchAllLessons(index: TrackIndexEntry[], rawQuery: string): CrossTrackMatch[] {
    const query = rawQuery.trim().toLowerCase();
    if (!query) return [];
    const results: (CrossTrackMatch & { order: number })[] = [];
    index.forEach((entry, order) => {
        const match = matchLesson(entry.lesson, query);
        if (match) {
            results.push({ ...entry, score: match.score, field: match.field, order });
        }
    });
    return results
        .sort((a, b) => b.score - a.score || a.order - b.order)
        .map(({ order: _order, ...result }) => result);
}

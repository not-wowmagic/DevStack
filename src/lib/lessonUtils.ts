import type { Lesson } from '../data/schema';

// Pure lesson helpers extracted verbatim from App/Sidebar in PR1 (T05),
// typed in PR2/T14. No logic change.

export function filterLessons(lessons: Lesson[], searchQuery: string): Lesson[] {
    if (!searchQuery) return lessons;
    const query = searchQuery.toLowerCase();
    return lessons.filter(
        l =>
            l.title.toLowerCase().includes(query) ||
            l.content.heading.toLowerCase().includes(query),
    );
}

export function progressPercent(completedCount: number, totalCount: number): number {
    return totalCount ? (completedCount / totalCount) * 100 : 0;
}

// Pure lesson helpers extracted verbatim from App.jsx / Sidebar.jsx in PR1
// (T05) so current behaviour can be unit-tested without a DOM. No logic change.

export function filterLessons(lessons, searchQuery) {
    if (!searchQuery) return lessons;
    const query = searchQuery.toLowerCase();
    return lessons.filter(
        l =>
            l.title.toLowerCase().includes(query) ||
            l.content.heading.toLowerCase().includes(query),
    );
}

export function progressPercent(completedCount, totalCount) {
    return totalCount ? (completedCount / totalCount) * 100 : 0;
}

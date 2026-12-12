// Pure helpers. filterLessons was replaced by ranked search in
// ./search.ts (PR3/T30); progressPercent remains for the sidebar maths
// (callers pass the FULL track total — see ./store.ts).

export function progressPercent(completedCount: number, totalCount: number): number {
    return totalCount ? (completedCount / totalCount) * 100 : 0;
}

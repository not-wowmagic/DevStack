import { languages } from '@/data/index';
import type { LanguageId } from '@/data/schema';

// PR3/T23: hash routing `#/<langId>/<lessonId>`. Parse/serialize are pure;
// App owns listening to `hashchange` and reconciling unknown lessons.
// First Python lesson id is "intro" (verified against data), so the
// default route matches §9 exactly.

export interface Route {
    langId: LanguageId;
    lessonId: string;
}

export const DEFAULT_ROUTE: Route = { langId: 'python', lessonId: 'intro' };

const ROUTE_RE = /^#\/([a-z]+)\/([a-z0-9-]+)$/;
const LANGUAGE_IDS = new Set(languages.map(l => l.id));

export function parseHash(hash: string): Route | null {
    const match = ROUTE_RE.exec(hash);
    if (!match) return null;
    const langId = match[1];
    if (!LANGUAGE_IDS.has(langId as LanguageId)) return null;
    return { langId: langId as LanguageId, lessonId: match[2] };
}

export function serializeRoute(route: Route): string {
    return `#/${route.langId}/${route.lessonId}`;
}

export function isSameRoute(a: Route, b: Route): boolean {
    return a.langId === b.langId && a.lessonId === b.lessonId;
}

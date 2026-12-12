import type { LanguageId, LanguageMeta, Lesson } from './schema';

// Data seam (codebase-design): callers learn only `languages` + `loadLessons`.
// Per-language lesson modules load lazily via dynamic import() (PR2/T20), so
// no track's lessons sit in the initial bundle. Results are cached per track.
export const languages: LanguageMeta[] = [
    { id: 'javascript', label: 'JavaScript', monacoLang: 'javascript', mode: 'run' },
    { id: 'python', label: 'Python', monacoLang: 'python', mode: 'run' },
    { id: 'typescript', label: 'TypeScript', monacoLang: 'typescript', mode: 'run' },
    { id: 'java', label: 'Java', monacoLang: 'java', mode: 'readonly' },
    { id: 'css', label: 'CSS', monacoLang: 'css', mode: 'preview' },
];

type LessonLoader = () => Promise<Lesson[]>;

const loaders: Record<LanguageId, LessonLoader> = {
    javascript: async () => (await import('./javascript.ts')).lessons,
    python: async () => (await import('./python.ts')).lessons,
    typescript: async () => (await import('./typescript.ts')).lessons,
    java: async () => (await import('./java.ts')).lessons,
    css: async () => (await import('./css.ts')).lessons,
};

const cache = new Map<LanguageId, Promise<Lesson[]>>();

export function loadLessons(id: LanguageId): Promise<Lesson[]> {
    let pending = cache.get(id);
    if (!pending) {
        // Evict on rejection so a failed chunk fetch (e.g. stale deploy)
        // can retry on the next selection instead of caching the failure.
        pending = loaders[id]().catch(err => {
            cache.delete(id);
            throw err;
        });
        cache.set(id, pending);
    }
    return pending;
}

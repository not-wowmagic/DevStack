import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import TopNav from './components/TopNav';
import Sidebar from './components/Sidebar';
import LessonPanel from './components/LessonPanel';
import CodeSandbox from './components/CodeSandbox';
import { languages, loadLessons } from '@/data/index';
import type { LanguageId, Lesson } from '@/data/schema';
import {
    loadPersisted,
    savePersisted,
    type PersistedState,
    type ProgressEntry,
} from '@/lib/persistence';
import { DEFAULT_ROUTE, isSameRoute, parseHash, serializeRoute, type Route } from '@/lib/router';
import { searchLessons } from '@/lib/search';
import { deriveCompletedIds, emptyProgressEntry, markManuallyCompleted } from '@/lib/store';

const EMPTY_ENTRY: ProgressEntry = emptyProgressEntry();
const SAVE_DEBOUNCE_MS = 400;

function initialRoute(): Route {
    return parseHash(window.location.hash) ?? DEFAULT_ROUTE;
}

function App() {
    const [route, setRoute] = useState<Route>(initialRoute);
    const [searchQuery, setSearchQuery] = useState('');
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [persisted, setPersisted] = useState<PersistedState>(() => loadPersisted());

    const persistedRef = useRef(persisted);
    const saveTimer = useRef<number | undefined>(undefined);

    const updatePersisted = useCallback((mutator: (prev: PersistedState) => PersistedState) => {
        const next = mutator(persistedRef.current);
        if (next === persistedRef.current) return;
        persistedRef.current = next;
        setPersisted(next);
        window.clearTimeout(saveTimer.current);
        saveTimer.current = window.setTimeout(() => savePersisted(next), SAVE_DEBOUNCE_MS);
    }, []);

    const selectedLanguage = route.langId;
    const activeLessonId = route.lessonId;

    // Sync state from the URL (back/forward, deep links). Malformed or
    // unknown hashes replaceState to the default route — no history spam,
    // no loop (replaceState does not fire hashchange).
    useEffect(() => {
        const onHashChange = () => {
            const parsed = parseHash(window.location.hash);
            if (!parsed) {
                window.history.replaceState(null, '', serializeRoute(DEFAULT_ROUTE));
                setRoute(DEFAULT_ROUTE);
                return;
            }
            setRoute(prev => (isSameRoute(prev, parsed) ? prev : parsed));
        };
        onHashChange();
        window.addEventListener('hashchange', onHashChange);
        return () => window.removeEventListener('hashchange', onHashChange);
    }, []);

    // Lazy per-language load (T20 preserved). Unknown lesson ids in a valid
    // track replaceState to the track's first lesson.
    useEffect(() => {
        let live = true;
        loadLessons(route.langId)
            .then(loaded => {
                if (!live) return;
                setLessons(loaded);
                if (loaded.length > 0 && !loaded.some(l => l.id === route.lessonId)) {
                    const first = { langId: route.langId, lessonId: loaded[0].id };
                    window.history.replaceState(null, '', serializeRoute(first));
                    setRoute(prev => (prev.langId === first.langId ? first : prev));
                }
            })
            .catch(() => {
                if (live) setLessons([]);
            });
        return () => {
            live = false;
        };
    }, [route]);

    // Remember the last lesson per track for language-switch restores (T27).
    useEffect(() => {
        updatePersisted(prev =>
            prev.lastLesson[route.langId] === route.lessonId
                ? prev
                : {
                      ...prev,
                      lastLesson: { ...prev.lastLesson, [route.langId]: route.lessonId },
                  },
        );
    }, [route, updatePersisted]);

    // Theme attribute on <html> (pre-paint script in index.html sets the
    // initial value; visual tokens are PR7).
    useEffect(() => {
        document.documentElement.dataset.theme = persisted.theme;
    }, [persisted.theme]);

    const entry = useMemo(
        () => persisted.progress[selectedLanguage] ?? EMPTY_ENTRY,
        [persisted.progress, selectedLanguage],
    );
    const passedIds = useMemo(() => new Set(entry.passed), [entry]);
    const manualIds = useMemo(() => new Set(entry.manuallyCompleted), [entry]);
    const completedIds = useMemo(() => deriveCompletedIds(entry), [entry]);

    const filteredLessons = useMemo(
        () => searchLessons(lessons, searchQuery),
        [lessons, searchQuery],
    );

    const activeLessonIndex = useMemo(
        () => lessons.findIndex(l => l.id === activeLessonId),
        [lessons, activeLessonId],
    );
    const activeLesson = lessons[activeLessonIndex] ?? null;
    const selectedLangMeta = languages.find(l => l.id === selectedLanguage);

    const navigate = useCallback((next: Route) => {
        setRoute(prev => {
            if (isSameRoute(prev, next)) return prev;
            window.location.hash = serializeRoute(next);
            return next;
        });
    }, []);

    const handleLanguageChange = (langId: LanguageId) => {
        if (langId === route.langId) return;
        // Clear synchronously so the loading window never renders the
        // previous track under the new language.
        setLessons([]);
        setSearchQuery('');
        const remembered = persistedRef.current.lastLesson[langId];
        navigate({ langId, lessonId: remembered && remembered.length > 0 ? remembered : 'intro' });
    };

    const handleSelectLesson = (id: string) => {
        navigate({ langId: route.langId, lessonId: id });
    };

    const handleNext = () => {
        const next = lessons[activeLessonIndex + 1];
        if (next) navigate({ langId: route.langId, lessonId: next.id });
    };

    const handlePrev = () => {
        const prevLesson = lessons[activeLessonIndex - 1];
        if (prevLesson) navigate({ langId: route.langId, lessonId: prevLesson.id });
    };

    const handleManualComplete = () => {
        updatePersisted(prev => ({
            ...prev,
            progress: {
                ...prev.progress,
                [route.langId]: markManuallyCompleted(
                    prev.progress[route.langId] ?? EMPTY_ENTRY,
                    route.lessonId,
                ),
            },
        }));
    };

    const draftKey = `${route.langId}/${route.lessonId}`;
    const handleCodeChange = (code: string) => {
        updatePersisted(prev =>
            prev.code[draftKey] === code
                ? prev
                : { ...prev, code: { ...prev.code, [draftKey]: code } },
        );
    };

    return (
        <div className="app-root">
            <TopNav
                selectedLanguage={selectedLanguage}
                onLanguageChange={handleLanguageChange}
                languages={languages}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
            />

            <div className="app-body">
                <Sidebar
                    lessons={filteredLessons}
                    totalCount={lessons.length}
                    completedCount={completedIds.size}
                    passedIds={passedIds}
                    manualIds={manualIds}
                    activeLesson={activeLessonId}
                    onSelectLesson={handleSelectLesson}
                    language={selectedLanguage}
                    searchQuery={searchQuery}
                />

                <main className="main-view" role="main">
                    <LessonPanel
                        lesson={activeLesson}
                        onNext={handleNext}
                        onPrev={handlePrev}
                        onManualComplete={handleManualComplete}
                        isCompleted={completedIds.has(activeLessonId)}
                        hasNext={activeLessonIndex >= 0 && activeLessonIndex < lessons.length - 1}
                        hasPrev={activeLessonIndex > 0}
                    />

                    <CodeSandbox
                        key={`${selectedLanguage}-${activeLessonId}`}
                        starterCode={activeLesson?.content?.starterCode ?? '// Start coding here\n'}
                        initialCode={
                            persisted.code[draftKey] ??
                            activeLesson?.content?.starterCode ??
                            '// Start coding here\n'
                        }
                        language={selectedLangMeta?.monacoLang ?? 'javascript'}
                        lessonId={`${selectedLanguage}-${activeLessonId}`}
                        consoleOpen={persisted.consoleOpen}
                        onConsoleOpenChange={open =>
                            updatePersisted(prev =>
                                prev.consoleOpen === open ? prev : { ...prev, consoleOpen: open },
                            )
                        }
                        onCodeChange={handleCodeChange}
                    />
                </main>
            </div>
        </div>
    );
}

export default App;

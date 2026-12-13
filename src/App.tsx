import {
    lazy,
    Suspense,
    useState,
    useMemo,
    useEffect,
    useRef,
    useCallback,
    type KeyboardEvent,
} from 'react';
import TopNav from './components/TopNav';
import Sidebar from './components/Sidebar';
import LessonPanel from './components/LessonPanel';
import CodeSandbox from './components/CodeSandbox';
import MobileDrawer from './components/MobileDrawer';
import ProfilePanel from './components/ProfilePanel';
import { languages, loadLessons } from '@/data/index';
import type { LanguageId, Lesson } from '@/data/schema';
import {
    BACKUP_KEY,
    loadPersisted,
    resetProgress,
    savePersisted,
    STORAGE_KEY,
    type PersistedState,
    type ProgressEntry,
} from '@/lib/persistence';
import { DEFAULT_ROUTE, isSameRoute, parseHash, serializeRoute, type Route } from '@/lib/router';
import { searchLessons } from '@/lib/search';
import {
    awardFirstPass,
    awardManualComplete,
    deriveCompletedIds,
    emptyProgressEntry,
    markManuallyCompleted,
    markPassed,
    newlyEarnedBadges,
    toggleStep,
} from '@/lib/store';
import { localDateKey, nextStreak } from '@/lib/streak';
import type { ImportResult } from '@/lib/transfer';
import { PROFILE_COPY } from '@/lib/profileCopy';
import type { CheckLanguage } from '@/lib/checks/runCheck';
import { useMediaQuery } from '@/lib/useMediaQuery';

const EMPTY_ENTRY: ProgressEntry = emptyProgressEntry();
const EMPTY_STEPS: string[] = [];
const SAVE_DEBOUNCE_MS = 400;

// PR13/T132: the palette is only rendered while open, so it loads on demand
// instead of sitting in the initial bundle.
const CommandPalette = lazy(() => import('./components/CommandPalette'));

function withEarnedBadges(state: PersistedState): PersistedState {
    const earned = newlyEarnedBadges(state);
    return earned.length === 0 ? state : { ...state, badges: [...state.badges, ...earned] };
}

type MobilePane = 'lesson' | 'code';

/** Ctrl/Cmd-K must not hijack typing in inputs, textareas or CodeMirror. */
function isEditableTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (target.isContentEditable) return true;
    return Boolean(
        target.closest('[contenteditable="true"]') || target.closest('[role="textbox"]'),
    );
}

function initialRoute(): Route {
    return parseHash(window.location.hash) ?? DEFAULT_ROUTE;
}

function App() {
    const [route, setRoute] = useState<Route>(initialRoute);
    const routeRef = useRef(route);
    const [searchQuery, setSearchQuery] = useState('');
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [persisted, setPersisted] = useState<PersistedState>(() => loadPersisted());
    // PR8/T78/T79: drawer is transient UI, the mobile pane choice is per
    // session (not persisted) — the smallest state that keeps both panes
    // mounted so the editor draft and console output survive a tab switch.
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [paletteOpen, setPaletteOpen] = useState(false);
    const [mobilePane, setMobilePane] = useState<MobilePane>('lesson');
    const [announcement, setAnnouncement] = useState('');
    const isMobile = useMediaQuery('(max-width: 767px)');
    const isDrawerBand = useMediaQuery('(max-width: 899px)');
    const drawerActive = drawerOpen && isDrawerBand;

    const persistedRef = useRef(persisted);
    const saveTimer = useRef<number | undefined>(undefined);
    const mainViewRef = useRef<HTMLElement>(null);

    const updatePersisted = useCallback((mutator: (prev: PersistedState) => PersistedState) => {
        const mutated = mutator(persistedRef.current);
        const next = withEarnedBadges(mutated);
        if (next === persistedRef.current) return;
        persistedRef.current = next;
        setPersisted(next);
        window.clearTimeout(saveTimer.current);
        saveTimer.current = window.setTimeout(() => {
            saveTimer.current = undefined;
            savePersisted(next);
        }, SAVE_DEBOUNCE_MS);
    }, []);

    const selectedLanguage = route.langId;
    const activeLessonId = route.lessonId;

    // Keep the ref in lockstep for navigate/correction guards (sol-loop S7).
    useEffect(() => {
        routeRef.current = route;
    }, [route]);

    // Sync state from the URL (back/forward, deep links). Malformed or
    // unknown hashes replaceState to the default route — no history spam,
    // no loop (replaceState does not fire hashchange).
    useEffect(() => {
        const onHashChange = () => {
            const parsed = parseHash(window.location.hash);
            if (!parsed) {
                window.history.replaceState(null, '', serializeRoute(DEFAULT_ROUTE));
                routeRef.current = DEFAULT_ROUTE;
                setRoute(DEFAULT_ROUTE);
                return;
            }
            setRoute(prev => (isSameRoute(prev, parsed) ? prev : parsed));
        };
        onHashChange();
        window.addEventListener('hashchange', onHashChange);
        return () => window.removeEventListener('hashchange', onHashChange);
    }, []);

    // Flush the debounced save on pagehide so the last ~400ms of edits
    // (draft/completion/console) are not lost on tab close (sol-loop S1).
    // Only when a save is actually pending — an idle tab must not clobber
    // newer state saved by another tab (sol-loop S8).
    useEffect(() => {
        const flush = () => {
            if (saveTimer.current === undefined) return;
            window.clearTimeout(saveTimer.current);
            saveTimer.current = undefined;
            savePersisted(persistedRef.current);
        };
        window.addEventListener('pagehide', flush);
        return () => window.removeEventListener('pagehide', flush);
    }, []);

    // Lazy per-language load (T20 preserved). Unknown lesson ids in a valid
    // track replaceState to the track's first lesson.
    useEffect(() => {
        let live = true;
        const requested = route;
        loadLessons(route.langId)
            .then(loaded => {
                // Guard (sol-loop S7+S9): a newer route may have committed
                // while this load was in flight; never install its lessons
                // or overwrite its URL. The newer route's effect re-runs.
                if (!live) return;
                if (!isSameRoute(routeRef.current, requested)) return;
                setLessons(loaded);
                if (loaded.length > 0 && !loaded.some(l => l.id === requested.lessonId)) {
                    const first = { langId: requested.langId, lessonId: loaded[0].id };
                    window.history.replaceState(null, '', serializeRoute(first));
                    routeRef.current = first;
                    setRoute(first);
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

    // On the stacked bands the page scroller is main-view, so a lesson change
    // must also return it to the top (the panel resets its own scroller).
    useEffect(() => {
        if (mainViewRef.current) mainViewRef.current.scrollTop = 0;
    }, [activeLessonId]);

    const navigate = useCallback((next: Route) => {
        if (isSameRoute(routeRef.current, next)) return;
        routeRef.current = next;
        window.location.hash = serializeRoute(next);
        setRoute(next);
    }, []);

    const closeDrawer = useCallback(() => setDrawerOpen(false), []);
    const closePalette = useCallback(() => setPaletteOpen(false), []);

    // Crossing 900px while the modal is open must clear the state, otherwise
    // the hidden triggers keep aria-expanded=true and rotating back reopens
    // the dialog by itself (S3). A media-query event keeps the state update
    // out of an effect body.
    useEffect(() => {
        if (typeof window.matchMedia !== 'function') return;
        const media = window.matchMedia('(max-width: 899px)');
        const onChange = (event: MediaQueryListEvent) => {
            if (!event.matches) setDrawerOpen(false);
        };
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    const openDrawer = () => {
        setDrawerOpen(true);
    };

    const openPalette = () => {
        setDrawerOpen(false);
        setPaletteOpen(true);
    };

    // T88/T89: one app-level shortcut. Ignored in editable fields (the
    // palette's own input, search, CodeMirror), so Esc stays local there.
    useEffect(() => {
        const onKeyDown = (event: globalThis.KeyboardEvent) => {
            if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
            if (event.key.toLowerCase() !== 'k') return;
            if (isEditableTarget(event.target)) return;
            event.preventDefault();
            setDrawerOpen(false);
            setPaletteOpen(true);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const handleLanguageChange = (langId: LanguageId) => {
        if (langId === route.langId) return;
        // Clear synchronously so the loading window never renders the
        // previous track under the new language.
        setLessons([]);
        setSearchQuery('');
        if (isMobile) setMobilePane('lesson');
        const remembered = persistedRef.current.lastLesson[langId];
        navigate({ langId, lessonId: remembered && remembered.length > 0 ? remembered : 'intro' });
    };

    const handleSelectLesson = (id: string) => {
        navigate({ langId: route.langId, lessonId: id });
        // Picking a lesson means the reader wants the lesson, not the editor;
        // the drawer closes and returns focus to its trigger.
        if (isMobile) setMobilePane('lesson');
        closeDrawer();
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
        updatePersisted(prev => {
            const award = awardManualComplete(
                prev.xp,
                prev.manualAwarded,
                `${route.langId}/${route.lessonId}`,
            );
            return {
                ...prev,
                xp: award.xp,
                manualAwarded: award.manualAwarded,
                progress: {
                    ...prev.progress,
                    [route.langId]: markManuallyCompleted(
                        prev.progress[route.langId] ?? EMPTY_ENTRY,
                        route.lessonId,
                    ),
                },
            };
        });
    };

    const draftKey = `${route.langId}/${route.lessonId}`;
    const handleCodeChange = (code: string) => {
        updatePersisted(prev =>
            prev.code[draftKey] === code
                ? prev
                : { ...prev, code: { ...prev.code, [draftKey]: code } },
        );
    };

    // T87: guidance step ticks are per lesson and purely additive in v1.
    const checkedSteps = persisted.stepChecks[draftKey] ?? EMPTY_STEPS;
    const handleToggleStep = (index: number) => {
        updatePersisted(prev => {
            const current = prev.stepChecks[draftKey] ?? EMPTY_STEPS;
            return {
                ...prev,
                stepChecks: { ...prev.stepChecks, [draftKey]: toggleStep(current, index) },
            };
        });
    };

    // PR10/T100: reveal progress is recorded per lesson, never penalised.
    const hintsRevealed = persisted.hintsRevealed[draftKey] ?? 0;
    const handleRevealHint = () => {
        updatePersisted(prev => {
            const current = prev.hintsRevealed[draftKey] ?? 0;
            if (current >= 2) return prev;
            return {
                ...prev,
                hintsRevealed: { ...prev.hintsRevealed, [draftKey]: current + 1 },
            };
        });
    };

    // PR12/T125: first pass awards +10 XP; repeats award nothing. The
    // awarded list is keyed lang/lesson (lesson ids repeat across tracks).
    const awardKey = draftKey;
    const handleCheckPass = () => {
        updatePersisted(prev => {
            const award = awardFirstPass(prev.xp, prev.firstPassAwarded, awardKey);
            return {
                ...prev,
                xp: award.xp,
                firstPassAwarded: award.firstPassAwarded,
                progress: {
                    ...prev.progress,
                    [route.langId]: markPassed(
                        prev.progress[route.langId] ?? EMPTY_ENTRY,
                        route.lessonId,
                    ),
                },
            };
        });
    };

    // PR12/T126: an app open counts as one visit per local day.
    useEffect(() => {
        updatePersisted(prev => {
            const streak = nextStreak(prev.streak, localDateKey(new Date()));
            return streak === prev.streak ? prev : { ...prev, streak };
        });
    }, [updatePersisted]);

    // PR12/T129: export is a plain download of the current state. PR13/T132:
    // the serializer loads on click, keeping transfer code off first load.
    const handleExport = async () => {
        const { serializeExport } = await import('@/lib/transfer');
        const blob = new Blob([serializeExport(persistedRef.current)], {
            type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = PROFILE_COPY.exportFilename(localDateKey(new Date()));
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    // PR12/T129: a valid import replaces the store atomically and saves at
    // once so a reload cannot resurrect the previous profile. The file size is
    // checked before reading so a huge pick cannot freeze the tab.
    const handleImport = async (file: File): Promise<ImportResult> => {
        const { MAX_IMPORT_BYTES, parseImport } = await import('@/lib/transfer');
        if (file.size > MAX_IMPORT_BYTES) {
            return { ok: false, error: PROFILE_COPY.importSize };
        }
        let raw: string;
        try {
            raw = await file.text();
        } catch {
            return { ok: false, error: PROFILE_COPY.importReadFailed };
        }
        const result = parseImport(raw);
        if (!result.ok) return result;
        const next = withEarnedBadges(result.state);
        window.clearTimeout(saveTimer.current);
        saveTimer.current = undefined;
        persistedRef.current = next;
        setPersisted(next);
        savePersisted(next);
        return { ok: true, state: next };
    };

    // PR12/T130: reset clears progress but keeps theme + console preferences.
    const handleReset = () => {
        const next = resetProgress(persistedRef.current);
        window.clearTimeout(saveTimer.current);
        saveTimer.current = undefined;
        try {
            window.localStorage.removeItem(STORAGE_KEY);
            window.localStorage.removeItem(BACKUP_KEY);
        } catch {
            // Private mode: nothing was stored, the in-memory reset still applies.
        }
        persistedRef.current = next;
        setPersisted(next);
        savePersisted(next);
        setSearchQuery('');
        navigate(DEFAULT_ROUTE);
        if (isMobile) setMobilePane('lesson');
        setDrawerOpen(false);
        setAnnouncement(PROFILE_COPY.resetDone);
        window.requestAnimationFrame(() => mainViewRef.current?.focus());
    };

    const handleUseSolution = (solution: string) => {
        updatePersisted(prev =>
            prev.code[draftKey] === solution
                ? prev
                : { ...prev, code: { ...prev.code, [draftKey]: solution } },
        );
    };

    const editorLang = selectedLangMeta?.editorLang;
    const checkLanguage: CheckLanguage =
        editorLang === 'python' || editorLang === 'typescript' ? editorLang : 'javascript';
    const currentCode = persisted.code[draftKey] ?? activeLesson?.content?.starterCode ?? '';
    const hasEditedCode = currentCode !== (activeLesson?.content?.starterCode ?? '');

    const handlePaletteSelect = (langId: LanguageId, lessonId: string) => {
        navigate({ langId, lessonId });
        if (isMobile) setMobilePane('lesson');
    };

    // T79: roles and hiding exist only where the toggle does, so 768px+ keeps
    // two ordinary panes with no stale tab semantics.
    const lessonPanelProps = isMobile
        ? {
              role: 'tabpanel' as const,
              id: 'pane-lesson',
              'aria-labelledby': 'pane-tab-lesson',
              hidden: mobilePane !== 'lesson',
          }
        : undefined;
    const codePanelProps = isMobile
        ? {
              role: 'tabpanel' as const,
              id: 'pane-code',
              'aria-labelledby': 'pane-tab-code',
              hidden: mobilePane !== 'code',
          }
        : undefined;

    // Automatic activation: arrows/Home/End move selection and focus.
    const handlePaneTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next: MobilePane =
            event.key === 'ArrowLeft' || event.key === 'Home' ? 'lesson' : 'code';
        setMobilePane(next);
        window.requestAnimationFrame(() => document.getElementById(`pane-tab-${next}`)?.focus());
    };

    const profilePanel = (
        <ProfilePanel
            state={persisted}
            onExport={handleExport}
            onImport={handleImport}
            onReset={handleReset}
        />
    );

    return (
        <div className="app-root">
            <a
                className="skip-link"
                id="skip-link"
                href="#main-content"
                onClick={event => {
                    event.preventDefault();
                    mainViewRef.current?.focus();
                }}
            >
                Skip to main content
            </a>
            <p className="sr-only" id="app-announcer" role="status" aria-live="polite">
                {announcement}
            </p>
            <TopNav
                selectedLanguage={selectedLanguage}
                onLanguageChange={handleLanguageChange}
                languages={languages}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                theme={persisted.theme}
                onThemeToggle={() =>
                    updatePersisted(prev => ({
                        ...prev,
                        theme: prev.theme === 'dark' ? 'light' : 'dark',
                    }))
                }
                drawerOpen={drawerActive}
                onOpenDrawer={openDrawer}
                onOpenPalette={openPalette}
                paletteOpen={paletteOpen}
            />

            <div className="app-body" inert={drawerActive || paletteOpen || undefined}>
                {!isDrawerBand && (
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
                        profile={profilePanel}
                    />
                )}

                <main
                    className="main-view"
                    id="main-content"
                    role="main"
                    tabIndex={-1}
                    data-pane={mobilePane}
                    ref={mainViewRef}
                >
                    {isMobile && (
                        <div
                            className="pane-tabs"
                            role="tablist"
                            aria-label="Lesson and code panes"
                        >
                            <button
                                type="button"
                                role="tab"
                                id="pane-tab-lesson"
                                className="pane-tab"
                                aria-selected={mobilePane === 'lesson'}
                                aria-controls="pane-lesson"
                                tabIndex={mobilePane === 'lesson' ? 0 : -1}
                                onClick={() => setMobilePane('lesson')}
                                onKeyDown={handlePaneTabKeyDown}
                            >
                                Lesson
                            </button>
                            <button
                                type="button"
                                role="tab"
                                id="pane-tab-code"
                                className="pane-tab"
                                aria-selected={mobilePane === 'code'}
                                aria-controls="pane-code"
                                tabIndex={mobilePane === 'code' ? 0 : -1}
                                onClick={() => setMobilePane('code')}
                                onKeyDown={handlePaneTabKeyDown}
                            >
                                Code
                            </button>
                        </div>
                    )}

                    <LessonPanel
                        lesson={activeLesson}
                        onNext={handleNext}
                        onPrev={handlePrev}
                        onManualComplete={handleManualComplete}
                        isCompleted={completedIds.has(activeLessonId)}
                        hasNext={activeLessonIndex >= 0 && activeLessonIndex < lessons.length - 1}
                        hasPrev={activeLessonIndex > 0}
                        checkedSteps={checkedSteps}
                        onToggleStep={handleToggleStep}
                        mode={selectedLangMeta?.mode ?? 'run'}
                        code={currentCode}
                        checkLanguage={checkLanguage}
                        isPassed={passedIds.has(activeLessonId)}
                        hintsRevealed={hintsRevealed}
                        onRevealHint={handleRevealHint}
                        onCheckPass={handleCheckPass}
                        onUseSolution={handleUseSolution}
                        hasEditedCode={hasEditedCode}
                        lessonKey={draftKey}
                        panelProps={lessonPanelProps}
                    />

                    <CodeSandbox
                        key={`${selectedLanguage}-${activeLessonId}`}
                        starterCode={activeLesson?.content?.starterCode ?? '// Start coding here\n'}
                        initialCode={
                            // Readonly tracks never restore drafts (sol-loop S6):
                            // a pre-PR4 persisted draft must not shadow the lesson.
                            selectedLangMeta?.mode === 'readonly'
                                ? (activeLesson?.content?.starterCode ?? '// Start coding here\n')
                                : (persisted.code[draftKey] ??
                                  activeLesson?.content?.starterCode ??
                                  '// Start coding here\n')
                        }
                        language={selectedLangMeta?.editorLang ?? 'javascript'}
                        langId={route.langId}
                        theme={persisted.theme}
                        mode={selectedLangMeta?.mode ?? 'run'}
                        previewHtml={activeLesson?.previewHtml}
                        lessonId={`${selectedLanguage}-${activeLessonId}`}
                        consoleOpen={persisted.consoleOpen}
                        onConsoleOpenChange={open =>
                            updatePersisted(prev =>
                                prev.consoleOpen === open ? prev : { ...prev, consoleOpen: open },
                            )
                        }
                        onCodeChange={handleCodeChange}
                        panelProps={codePanelProps}
                    />
                </main>
            </div>

            {drawerActive && (
                <MobileDrawer
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onClose={closeDrawer}
                >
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
                        profile={profilePanel}
                    />
                </MobileDrawer>
            )}

            {paletteOpen && (
                <Suspense fallback={null}>
                    <CommandPalette
                        languages={languages}
                        lastLesson={persisted.lastLesson}
                        onSelect={handlePaletteSelect}
                        onClose={closePalette}
                    />
                </Suspense>
            )}
        </div>
    );
}

export default App;

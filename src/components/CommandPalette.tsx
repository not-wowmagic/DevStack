import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { LanguageId, LanguageMeta, Lesson } from '@/data/schema';
import { loadLessons } from '@/data/index';
import { searchAllLessons, type SearchField, type TrackIndexEntry } from '@/lib/search';

export interface CommandPaletteProps {
    languages: LanguageMeta[];
    /** Per-track last lesson ids from the PR3 store (recents). */
    lastLesson: Record<string, string>;
    onSelect: (langId: LanguageId, lessonId: string) => void;
    onClose: () => void;
}

interface PaletteOption extends TrackIndexEntry {
    hint: SearchField | 'recent';
    lesson: Lesson;
}

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const FIELD_LABEL: Record<SearchField, string> = {
    title: 'title',
    heading: 'heading',
    task: 'task',
    intro: 'intro',
    steps: 'steps',
    syntax: 'syntax',
};

/**
 * Command palette (PR9/T88), hand-rolled — no cmdk.
 * Ctrl/Cmd-K opens, cross-track ranked search over the lazy track modules,
 * recents come from the per-track lastLesson map. APG combobox/listbox:
 * the input owns the aria-activedescendant, options are aria-selected.
 */
function CommandPalette({ languages, lastLesson, onSelect, onClose }: CommandPaletteProps) {
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);
    const [index, setIndex] = useState<TrackIndexEntry[] | null>(null);
    const [loadFailed, setLoadFailed] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);

    // Load every track once when the palette opens; chunks stay lazy.
    useEffect(() => {
        let live = true;
        Promise.all(
            languages.map(async meta => ({
                meta,
                lessons: await loadLessons(meta.id),
            })),
        )
            .then(groups => {
                if (!live) return;
                const flat: TrackIndexEntry[] = [];
                groups.forEach(({ meta, lessons }) => {
                    lessons.forEach(lesson =>
                        flat.push({ langId: meta.id, langLabel: meta.label, lesson }),
                    );
                });
                setIndex(flat);
            })
            .catch(() => {
                if (!live) return;
                setLoadFailed(true);
                setIndex([]);
            });
        return () => {
            live = false;
        };
    }, [languages]);

    const results = useMemo<PaletteOption[]>(() => {
        if (!index) return [];
        if (!query.trim()) {
            const byKey = new Map(
                index.map(entry => [`${entry.langId}/${entry.lesson.id}`, entry]),
            );
            return Object.entries(lastLesson)
                .slice(-5)
                .reverse()
                .map(([langId, lessonId]) => byKey.get(`${langId}/${lessonId}`))
                .filter((entry): entry is TrackIndexEntry => Boolean(entry))
                .map(entry => ({ ...entry, hint: 'recent' as const }));
        }
        return searchAllLessons(index, query).map(match => ({
            langId: match.langId,
            langLabel: match.langLabel,
            lesson: match.lesson,
            hint: match.field,
        }));
    }, [index, query, lastLesson]);

    const activeOption = results[Math.min(active, Math.max(results.length - 1, 0))];
    const countText = query.trim()
        ? `${results.length} ${results.length === 1 ? 'result' : 'results'} across all tracks`
        : `Recent lessons (${results.length})`;
    const emptyText = !index
        ? 'Loading lessons…'
        : loadFailed
          ? 'Lessons could not be loaded. Try again.'
          : query.trim()
            ? `No lessons match “${query.trim()}”.`
            : 'No recent lessons yet. Type to search every track.';

    // Modal behaviour: focus the input, trap Tab, restore the invoker.
    useEffect(() => {
        previousFocusRef.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
        inputRef.current?.focus();

        const onKeyDown = (event: globalThis.KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                onClose();
                return;
            }
            if (event.key !== 'Tab' || !panelRef.current) return;
            const nodes = Array.from(
                panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
            ).filter(node => node.offsetParent !== null);
            if (nodes.length === 0) return;
            const first = nodes[0];
            const last = nodes[nodes.length - 1];
            const current = document.activeElement as HTMLElement | null;
            if (event.shiftKey && (current === first || !panelRef.current.contains(current))) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && current === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', onKeyDown, true);
        return () => {
            document.removeEventListener('keydown', onKeyDown, true);
            const previous = previousFocusRef.current;
            if (previous?.isConnected && previous.offsetParent !== null) previous.focus();
        };
    }, [onClose]);

    // Keep the active option visible in the listbox.
    useEffect(() => {
        if (!activeOption) return;
        document
            .getElementById(`palette-option-${results.indexOf(activeOption)}`)
            ?.scrollIntoView({ block: 'nearest' });
    }, [activeOption, results]);

    const choose = (option: PaletteOption | undefined) => {
        if (!option) return;
        onSelect(option.langId, option.lesson.id);
        onClose();
    };

    const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActive(value => Math.min(value + 1, Math.max(results.length - 1, 0)));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActive(value => Math.max(value - 1, 0));
        } else if (event.altKey && event.key === 'Home') {
            // APG listbox: the first/last jump is optional and must not take
            // over the browser's text editing, so it sits on Alt+Home/End and
            // plain Home/End keep moving the caret in this combobox input.
            event.preventDefault();
            setActive(0);
        } else if (event.altKey && event.key === 'End') {
            event.preventDefault();
            setActive(Math.max(results.length - 1, 0));
        } else if (event.key === 'Enter') {
            event.preventDefault();
            choose(activeOption);
        }
    };

    const activeId =
        results.length > 0 ? `palette-option-${results.indexOf(activeOption)}` : undefined;

    return (
        <div
            className="palette-overlay"
            onMouseDown={event => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                className="palette"
                role="dialog"
                aria-modal="true"
                aria-labelledby="palette-title"
                ref={panelRef}
            >
                <h2 id="palette-title" className="sr-only">
                    Search lessons
                </h2>

                <div className="palette-search">
                    <svg
                        className="palette-search-icon"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                    >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        id="palette-input"
                        ref={inputRef}
                        type="text"
                        name="palette-search"
                        className="palette-input"
                        role="combobox"
                        aria-autocomplete="list"
                        aria-expanded={results.length > 0}
                        aria-controls={results.length > 0 ? 'palette-listbox' : undefined}
                        aria-activedescendant={activeId}
                        aria-describedby="palette-count"
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="Search all lessons..."
                        aria-label="Search all lessons"
                        value={query}
                        onChange={event => {
                            setQuery(event.target.value);
                            setActive(0);
                        }}
                        onKeyDown={onInputKeyDown}
                    />
                    <button
                        type="button"
                        className="palette-close"
                        aria-label="Close search"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>

                <p className="palette-count" id="palette-count" role="status">
                    {countText}
                </p>

                {results.length > 0 ? (
                    <ul
                        className="palette-list"
                        id="palette-listbox"
                        role="listbox"
                        aria-label={query.trim() ? 'Search results' : 'Recent lessons'}
                    >
                        {results.map((option, i) => (
                            <li
                                key={`${option.langId}/${option.lesson.id}`}
                                id={`palette-option-${i}`}
                                role="option"
                                aria-selected={option === activeOption}
                                className={`palette-option ${option === activeOption ? 'active' : ''}`}
                                onMouseMove={() => setActive(i)}
                                onClick={() => choose(option)}
                            >
                                <span className="palette-track">{option.langLabel}</span>
                                <span className="palette-title">{option.lesson.title}</span>
                                <span className="palette-hint">
                                    {option.hint === 'recent' ? 'recent' : FIELD_LABEL[option.hint]}
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="palette-empty" role="status">
                        {emptyText}
                    </p>
                )}

                <p className="palette-footer" aria-hidden="true">
                    <kbd>↑</kbd>
                    <kbd>↓</kbd> navigate · <kbd>Enter</kbd> open · <kbd>Esc</kbd> close
                </p>
            </div>
        </div>
    );
}

export default CommandPalette;

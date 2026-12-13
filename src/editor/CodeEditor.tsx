import { useEffect, useRef, useState } from 'react';
import type { LanguageId } from '@/data/schema';
import { languageLoaders } from './extensions';
import { EDITOR_THEME_SPEC, SYNTAX_COLORS, type EditorThemeName } from './themes';

/**
 * Build the theme extension lazily (all CM imports inside the boundary).
 * Colours are CSS variable references, so switching [data-theme] restyles the
 * syntax too; only the `dark` flag (scrollbar/selection defaults) is per-name.
 */
async function buildThemeExtension(name: EditorThemeName) {
    const [{ EditorView }, langPkg, { tags }] = await Promise.all([
        import('@codemirror/view'),
        import('@codemirror/language'),
        import('@lezer/highlight'),
    ]);
    const { HighlightStyle, syntaxHighlighting } = langPkg;
    const highlight = HighlightStyle.define([
        { tag: tags.keyword, color: SYNTAX_COLORS.keyword },
        { tag: tags.comment, color: SYNTAX_COLORS.comment, fontStyle: 'italic' },
        { tag: tags.string, color: SYNTAX_COLORS.string },
        { tag: tags.number, color: SYNTAX_COLORS.number },
        { tag: tags.typeName, color: SYNTAX_COLORS.typeName },
        { tag: tags.propertyName, color: SYNTAX_COLORS.propertyName },
        { tag: tags.function(tags.variableName), color: SYNTAX_COLORS.function },
        { tag: tags.variableName, color: SYNTAX_COLORS.variableName },
        { tag: tags.operator, color: SYNTAX_COLORS.operator },
        { tag: tags.punctuation, color: SYNTAX_COLORS.punctuation },
    ]);
    return [
        EditorView.theme(EDITOR_THEME_SPEC, { dark: name === 'dark' }),
        syntaxHighlighting(highlight),
    ];
}

// PR5/T50+T53: lazy CodeMirror 6 wrapper.
// - Core + language extensions load via dynamic import() (off initial path).
// - Controlled value with a doc-sync guard: user edits emit onChange and
//   record lastEmitted; external value changes replace the doc only when
//   they did not originate from the view itself (cursor preserved).
// - Compartments reconfigure language/readOnly/theme without recreating
//   the editor. Mod-Enter runs via onRun (highest-priority keymap).
// - If the CM import fails, a labelled plain textarea fallback renders
//   (visible + console.warn) — never a blank editor.

export interface CodeEditorProps {
    value: string;
    onChange: (value: string) => void;
    language: LanguageId;
    readOnly?: boolean;
    theme?: EditorThemeName;
    /** Accessible name, e.g. "JavaScript code editor". */
    ariaLabel: string;
    onRun?: () => void;
}

export function CodeEditor({
    value,
    onChange,
    language,
    readOnly = false,
    theme = 'light',
    ariaLabel,
    onRun,
}: CodeEditorProps) {
    const hostRef = useRef<HTMLDivElement>(null);
    const viewRef = useRef<unknown>(null);
    const langCompartmentRef = useRef<unknown>(null);
    const readOnlyCompartmentRef = useRef<unknown>(null);
    const themeCompartmentRef = useRef<unknown>(null);
    const ariaCompartmentRef = useRef<unknown>(null);
    const lastEmittedRef = useRef(value);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const valueRef = useRef(value);
    const languageRef = useRef(language);
    const readOnlyRef = useRef(readOnly);
    const themeRef = useRef(theme);
    const ariaLabelRef = useRef(ariaLabel);
    const onChangeRef = useRef(onChange);
    const onRunRef = useRef(onRun);
    useEffect(() => {
        valueRef.current = value;
        languageRef.current = language;
        readOnlyRef.current = readOnly;
        themeRef.current = theme;
        ariaLabelRef.current = ariaLabel;
        onChangeRef.current = onChange;
        onRunRef.current = onRun;
    });

    // Capture-phase run shortcut: reliable on Android Chrome's EditContext,
    // where CodeMirror's own Mod-Enter keymap does not see the event.
    useEffect(() => {
        const host = hostRef.current;
        if (!host) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
            if (!onRunRef.current) return;
            event.preventDefault();
            event.stopPropagation();
            onRunRef.current();
        };
        host.addEventListener('keydown', onKeyDown, true);
        return () => host.removeEventListener('keydown', onKeyDown, true);
    }, []);

    // Create the editor once (lazy imports).
    useEffect(() => {
        let disposed = false;
        let view: { destroy: () => void } | undefined;
        (async () => {
            try {
                const [statePkg, viewPkg, cmdPkg] = await Promise.all([
                    import('@codemirror/state'),
                    import('@codemirror/view'),
                    import('@codemirror/commands'),
                ]);
                const { EditorState, Compartment, Prec } = statePkg;
                const { EditorView, lineNumbers, highlightActiveLine, keymap } = viewPkg;
                const { history, defaultKeymap, historyKeymap, indentWithTab } = cmdPkg;

                const langCompartment = new Compartment();
                const readOnlyCompartment = new Compartment();
                const themeCompartment = new Compartment();
                const ariaCompartment = new Compartment();
                langCompartmentRef.current = langCompartment;
                readOnlyCompartmentRef.current = readOnlyCompartment;
                themeCompartmentRef.current = themeCompartment;
                ariaCompartmentRef.current = ariaCompartment;

                const languageExt = await languageLoaders[languageRef.current]();
                if (disposed || !hostRef.current) return;

                const state = EditorState.create({
                    doc: valueRef.current,
                    extensions: [
                        lineNumbers(),
                        highlightActiveLine(),
                        history(),
                        keymap.of([
                            ...defaultKeymap,
                            ...historyKeymap,
                            indentWithTab,
                            {
                                // WCAG 2.1.2: Tab indent must not trap focus.
                                // Move to an enabled control, never leave it on
                                // body (run may be disabled while running).
                                key: 'Escape',
                                run: view => {
                                    const root =
                                        view.contentDOM.closest('.sandbox-pane') ?? document;
                                    const target = root.querySelector<HTMLElement>(
                                        '#run-code-btn:not([disabled]), #console-toggle',
                                    );
                                    view.contentDOM.blur();
                                    target?.focus();
                                    return true;
                                },
                            },
                        ]),
                        Prec.highest(
                            keymap.of([
                                {
                                    key: 'Mod-Enter',
                                    run: () => {
                                        onRunRef.current?.();
                                        return true;
                                    },
                                },
                            ]),
                        ),
                        langCompartment.of(languageExt),
                        readOnlyCompartment.of([
                            EditorState.readOnly.of(readOnlyRef.current),
                            EditorView.editable.of(!readOnlyRef.current),
                        ]),
                        themeCompartment.of(await buildThemeExtension(themeRef.current)),
                        ariaCompartment.of(
                            EditorView.contentAttributes.of({
                                'aria-label': ariaLabelRef.current,
                            }),
                        ),
                        EditorView.updateListener.of(update => {
                            if (update.docChanged) {
                                const next = update.state.doc.toString();
                                lastEmittedRef.current = next;
                                onChangeRef.current(next);
                            }
                        }),
                    ],
                });
                if (disposed) return;
                const created = new EditorView({ state, parent: hostRef.current });
                view = created;
                viewRef.current = created;
                // PR13/T134: the scroller is a scrollable region. CodeMirror
                // leaves it tabindex=-1, which axe reports as
                // scrollable-region-focusable at 1280px where the editor can
                // scroll. Make the region a labelled, keyboard-reachable stop;
                // the textbox inside remains the editing surface.
                created.scrollDOM.tabIndex = 0;
                created.scrollDOM.setAttribute('role', 'group');
                created.scrollDOM.setAttribute('aria-label', 'Code editor scroll area');
                // Resync props that changed during the awaits (S3/S7): their
                // effects ran while viewRef was null and were not reapplied.
                // Covers doc, language, readOnly and theme compartments so a
                // PR7 live theme switch cannot be stuck at create-time values.
                if (created.state.doc.toString() !== valueRef.current) {
                    const resynced = created.state.update({
                        changes: {
                            from: 0,
                            to: created.state.doc.length,
                            insert: valueRef.current,
                        },
                    });
                    created.dispatch(resynced);
                    lastEmittedRef.current = valueRef.current;
                }
                const latestLanguage = await languageLoaders[languageRef.current]();
                if (disposed) return;
                created.dispatch({
                    effects: [
                        langCompartment.reconfigure(latestLanguage),
                        readOnlyCompartment.reconfigure([
                            EditorState.readOnly.of(readOnlyRef.current),
                            EditorView.editable.of(!readOnlyRef.current),
                        ]),
                        themeCompartment.reconfigure(await buildThemeExtension(themeRef.current)),
                    ],
                });
                setLoading(false);
            } catch (err) {
                console.warn('devstack: code editor failed to load, using textarea fallback', err);
                if (!disposed) {
                    setFailed(true);
                    setLoading(false);
                }
            }
        })();
        return () => {
            disposed = true;
            view?.destroy();
            viewRef.current = null;
        };
    }, []);

    // External value sync (guarded against our own emissions).
    useEffect(() => {
        const view = viewRef.current as {
            state: { doc: { toString(): string; length: number } };
            dispatch: (trs: unknown) => void;
        } | null;
        if (!view) return;
        const current = view.state.doc.toString();
        if (current !== value && lastEmittedRef.current !== value) {
            view.dispatch({
                changes: { from: 0, to: current.length, insert: value },
            });
            lastEmittedRef.current = value;
        }
    }, [value]);

    // Language compartment reconfigure.
    useEffect(() => {
        const view = viewRef.current as { dispatch: (trs: unknown) => void } | null;
        const compartment = langCompartmentRef.current as {
            reconfigure: (ext: unknown) => unknown;
        } | null;
        if (!view || !compartment) return;
        let live = true;
        languageLoaders[language]()
            .then(ext => {
                if (live) view.dispatch({ effects: compartment.reconfigure(ext) });
            })
            .catch(() => {
                // Initial load already succeeded via the same loader; a later
                // language failure leaves the previous language in place.
            });
        return () => {
            live = false;
        };
    }, [language]);

    // ReadOnly compartment reconfigure.
    useEffect(() => {
        const view = viewRef.current as { dispatch: (trs: unknown) => void } | null;
        const compartment = readOnlyCompartmentRef.current as {
            reconfigure: (ext: unknown) => unknown;
        } | null;
        if (!view || !compartment) return;
        let live = true;
        Promise.all([import('@codemirror/state'), import('@codemirror/view')])
            .then(([statePkg, viewPkg]) => {
                if (!live || viewRef.current !== view) return;
                view.dispatch({
                    effects: compartment.reconfigure([
                        statePkg.EditorState.readOnly.of(readOnly),
                        viewPkg.EditorView.editable.of(!readOnly),
                    ]),
                });
            })
            .catch(() => {
                // Import already succeeded for the editor itself; a failed
                // reconfigure leaves the previous mode in place.
            });
        return () => {
            live = false;
        };
    }, [readOnly]);

    // Accessible name reconfigure (mode/language text can change).
    useEffect(() => {
        const view = viewRef.current as { dispatch: (trs: unknown) => void } | null;
        const compartment = ariaCompartmentRef.current as {
            reconfigure: (ext: unknown) => unknown;
        } | null;
        if (!view || !compartment) return;
        void import('@codemirror/view').then(viewPkg => {
            if (viewRef.current !== view) return;
            view.dispatch({
                effects: compartment.reconfigure(
                    viewPkg.EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
                ),
            });
        });
    }, [ariaLabel]);

    // Theme compartment reconfigure.
    useEffect(() => {
        const view = viewRef.current as { dispatch: (trs: unknown) => void } | null;
        const compartment = themeCompartmentRef.current as {
            reconfigure: (ext: unknown) => unknown;
        } | null;
        if (!view || !compartment) return;
        let live = true;
        buildThemeExtension(theme)
            .then(ext => {
                if (live) view.dispatch({ effects: compartment.reconfigure(ext) });
            })
            .catch(() => {});
        return () => {
            live = false;
        };
    }, [theme]);

    if (failed) {
        return (
            <div className="editor-host editor-fallback">
                <label htmlFor="code-fallback">Code editor (plain text fallback)</label>
                <textarea
                    id="code-fallback"
                    aria-label={ariaLabel}
                    value={value}
                    readOnly={readOnly}
                    onChange={e => {
                        lastEmittedRef.current = e.target.value;
                        onChange(e.target.value);
                    }}
                    onKeyDown={e => {
                        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                            e.preventDefault();
                            onRun?.();
                        }
                    }}
                />
            </div>
        );
    }

    return (
        <div className="editor-host" ref={hostRef} aria-busy={loading || undefined}>
            {loading && (
                <div className="editor-loading" role="status">
                    Loading editor…
                </div>
            )}
        </div>
    );
}

import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { LanguageId, RunMode } from '@/data/schema';
import { run } from '@/lib/runner/run';
import { runPython, splitInputLines } from '@/lib/runner/python';
import { CodeEditor } from '@/editor/CodeEditor';
import type { EditorThemeName } from '@/editor/themes';
import { CssPreview } from './CssPreview';

export interface CodeSandboxProps {
    starterCode: string;
    /** Draft to restore for this lesson, or the starter code when none. */
    initialCode: string;
    /** Editor language id (run dispatch + filename extension). */
    language: string;
    /** Curriculum language id (CodeMirror language extension). */
    langId: LanguageId;
    theme: EditorThemeName;
    /** Used as key to reset editor on lesson change. */
    lessonId: string;
    /** Honest-execution mode for this track (PR4). */
    mode: RunMode;
    /** Preview-mode tracks only: HTML the user's CSS styles. */
    previewHtml?: string;
    consoleOpen: boolean;
    onConsoleOpenChange: (open: boolean) => void;
    onCodeChange: (code: string) => void;
    /** Mobile tab semantics (`role=tabpanel`, `hidden`) from App (PR8/T79). */
    panelProps?: React.HTMLAttributes<HTMLDivElement>;
}

// Mode strings live here (single constants area for sandbox copy, T47).
const COPY = {
    tsNote: 'Runs as JavaScript after types are removed — no type-checking here.',
    previewBadge: 'Live preview',
    readonlyBadge: "Reading lesson — Java doesn't run in the browser",
    loadingPython: 'Loading Python runtime…',
    timedOut: 'Stopped: took too long (possible infinite loop)',
    copied: 'Code copied to clipboard',
};

interface OutputLine {
    type: 'log' | 'warn' | 'error' | 'info' | 'system';
    text: string;
}

/**
 * CodeSandbox – Right-side pane: CodeMirror editor plus honest execution.
 * run modes execute in web workers (PR4); preview mode renders the CSS
 * preview; readonly mode is view-only with copy.
 */
const EXT_BY_LANGUAGE: Record<string, string> = {
    javascript: 'js',
    typescript: 'ts',
    python: 'py',
    css: 'css',
    java: 'java',
};

const LABEL_BY_LANGUAGE: Record<string, string> = {
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    python: 'Python',
    css: 'CSS',
    java: 'Java',
};

function CodeSandbox({
    starterCode,
    initialCode,
    language,
    langId,
    theme,
    lessonId,
    mode,
    previewHtml,
    consoleOpen,
    onConsoleOpenChange,
    onCodeChange,
    panelProps,
}: CodeSandboxProps) {
    const [code, setCode] = useState(initialCode);
    const [output, setOutput] = useState<OutputLine[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [announcement, setAnnouncement] = useState('');
    const [inputText, setInputText] = useState('');
    const [previewCss, setPreviewCss] = useState(initialCode);
    const [showUndo, setShowUndo] = useState(false);
    const preResetRef = useRef('');
    const undoTimerRef = useRef<number | undefined>(undefined);
    const revokeTimersRef = useRef<number[]>([]);
    const announceTimerRef = useRef<number | undefined>(undefined);

    useEffect(() => {
        return () => {
            // Read the ref at unmount (S10): fired timers replace the array.
            revokeTimersRef.current.forEach(id => window.clearTimeout(id));
            window.clearTimeout(announceTimerRef.current);
        };
    }, []);
    const outputRef = useRef<HTMLDivElement>(null);

    // Debounced (~300ms) live CSS preview updates (T45).
    useEffect(() => {
        const timer = setTimeout(() => setPreviewCss(code), 300);
        return () => clearTimeout(timer);
    }, [code]);

    // Reset code when lesson changes (to its restored draft). Waiver:
    // pre-existing reset effect; App keys this component by lessonId so it
    // remounts on change; PR5 replaces the internals.
    /* eslint-disable react-hooks/set-state-in-effect */
    React.useEffect(() => {
        setCode(initialCode);
        setOutput([]);
        setHasError(false);
    }, [lessonId, initialCode]);
    /* eslint-enable react-hooks/set-state-in-effect */

    const announce = useCallback((text: string) => {
        window.clearTimeout(announceTimerRef.current);
        setAnnouncement('');
        announceTimerRef.current = window.setTimeout(() => setAnnouncement(text), 60);
    }, []);

    const runCode = useCallback(async () => {
        if (mode !== 'run' || isRunning) return;
        setIsRunning(true);
        setHasError(false);
        onConsoleOpenChange(true); // Open console when running code
        const timestamp = new Date().toLocaleTimeString();
        const systemLine: OutputLine = { type: 'system', text: `▶ Ran at ${timestamp}` };
        const languageLabel = LABEL_BY_LANGUAGE[language] ?? language;

        try {
            const result =
                language === 'python'
                    ? await runPython(code, {
                          stdinLines: splitInputLines(inputText),
                          onLoading: () =>
                              setOutput([{ type: 'system', text: COPY.loadingPython }]),
                      })
                    : await run(code, {
                          language: language === 'typescript' ? 'typescript' : 'javascript',
                          stdinLines: splitInputLines(inputText),
                      });
            const logs: OutputLine[] = result.lines.map(line => ({
                type: line.kind,
                text: line.text,
            }));
            if (result.loadTimedOut) {
                logs.push({
                    type: 'error',
                    text: 'Error: Python runtime took too long to load',
                });
            } else if (result.timedOut) {
                logs.push({ type: 'error', text: COPY.timedOut });
            } else if (result.error) {
                logs.push({
                    type: 'error',
                    text: `${result.error.name}: ${result.error.message}`,
                });
            }
            if (logs.length === 0) {
                logs.push({ type: 'info', text: '(Code executed — no output)' });
            }
            setOutput([systemLine, ...logs]);
            setHasError(Boolean(result.error) || Boolean(result.timedOut));

            const count = result.lines.length;
            announce(
                result.loadTimedOut
                    ? `${languageLabel} error: the runtime took too long to load`
                    : result.timedOut
                      ? `${languageLabel} stopped: took too long (possible infinite loop)`
                      : result.error
                        ? `${languageLabel} error: ${`${result.error.name}: ${result.error.message}`.slice(0, 120)}`
                        : `${languageLabel} ran: ${count} ${count === 1 ? 'line' : 'lines'} of output`,
            );
        } catch (err) {
            const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
            setOutput([systemLine, { type: 'error', text: message }]);
            setHasError(true);
            announce(`${languageLabel} error: ${message.slice(0, 120)}`);
        }

        setIsRunning(false);
        setTimeout(() => {
            if (outputRef.current) {
                outputRef.current.scrollTop = outputRef.current.scrollHeight;
            }
        }, 50);
    }, [code, language, mode, inputText, isRunning, onConsoleOpenChange, announce]);

    const copyCode = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(code);
            setOutput([{ type: 'system', text: COPY.copied }]);
            onConsoleOpenChange(true);
            // Preview mode has its own .copy-feedback status; run/read-only
            // modes rely on the concise status region (S1).
            if (mode !== 'preview') announce(COPY.copied);
        } catch {
            const message = 'Error: clipboard unavailable in this browser context';
            setOutput([{ type: 'error', text: message }]);
            setHasError(true);
            onConsoleOpenChange(true);
            if (mode !== 'preview') announce(message);
        }
    }, [code, mode, onConsoleOpenChange, announce]);

    const clearOutput = () => {
        setOutput([]);
        setHasError(false);
    };

    const resetCode = () => {
        preResetRef.current = code;
        setCode(starterCode);
        onCodeChange(starterCode);
        setOutput([]);
        setHasError(false);
        // Inline 5s undo window (no toast system, no window.confirm).
        setShowUndo(true);
        window.clearTimeout(undoTimerRef.current);
        undoTimerRef.current = window.setTimeout(() => setShowUndo(false), 5000);
    };

    const undoReset = () => {
        setCode(preResetRef.current);
        onCodeChange(preResetRef.current);
        setShowUndo(false);
        window.clearTimeout(undoTimerRef.current);
    };

    const downloadCode = () => {
        const ext = EXT_BY_LANGUAGE[language] ?? 'txt';
        const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `${lessonId}.${ext}`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        // Revoke after the download has had a chance to start (S5); the id
        // is tracked so unmount clears it (S8).
        const timer = window.setTimeout(() => {
            URL.revokeObjectURL(url);
            revokeTimersRef.current = revokeTimersRef.current.filter(t => t !== timer);
        }, 1000);
        revokeTimersRef.current.push(timer);
    };

    return (
        <div className="sandbox-pane" {...panelProps}>
            {/* Editor Window */}
            <div className="editor-window">
                {/* Editor Header */}
                <div className="editor-header">
                    <div className="editor-tabs">
                        <span className="editor-tab active" id="editor-tab-main">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                width="13"
                                height="13"
                                aria-hidden="true"
                            >
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                            </svg>
                            main.
                            {language === 'javascript'
                                ? 'js'
                                : language === 'typescript'
                                  ? 'ts'
                                  : language === 'python'
                                    ? 'py'
                                    : language === 'java'
                                      ? 'java'
                                      : 'css'}
                        </span>
                    </div>
                    <div className="editor-header-actions">
                        {mode !== 'readonly' && (
                            <button
                                className="editor-icon-btn"
                                onClick={resetCode}
                                title="Reset to starter code"
                                id="reset-code-btn"
                                aria-label="Reset code"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    width="15"
                                    height="15"
                                    aria-hidden="true"
                                >
                                    <polyline points="1 4 1 10 7 10" />
                                    <path d="M3.51 15a9 9 0 1 0 .49-4.5" />
                                </svg>
                            </button>
                        )}
                        {showUndo && mode !== 'readonly' && (
                            <button
                                className="btn btn-ghost"
                                onClick={undoReset}
                                id="undo-reset-btn"
                                aria-label="Undo reset"
                            >
                                Undo reset
                            </button>
                        )}
                        <button
                            className="btn btn-ghost"
                            onClick={copyCode}
                            id="copy-code-btn"
                            aria-label="Copy code"
                        >
                            Copy
                        </button>
                        <button
                            className="btn btn-ghost"
                            onClick={downloadCode}
                            id="download-code-btn"
                            aria-label="Download code"
                        >
                            Download
                        </button>
                        {mode === 'preview' && (
                            <span className="mode-badge">{COPY.previewBadge}</span>
                        )}
                        {mode === 'readonly' && (
                            <span className="mode-badge">{COPY.readonlyBadge}</span>
                        )}
                        {mode === 'run' && language === 'typescript' && (
                            <span className="run-note" id="ts-run-note">
                                {COPY.tsNote}
                            </span>
                        )}
                        {mode === 'run' && language === 'python' && (
                            <span className="sr-only" id="python-run-note">
                                The first run loads the Python runtime.
                            </span>
                        )}
                        {mode === 'run' && (
                            <button
                                className={`btn btn-run ${isRunning ? 'running' : ''}`}
                                onClick={runCode}
                                disabled={isRunning}
                                id="run-code-btn"
                                aria-label="Run code"
                                aria-describedby={
                                    language === 'typescript'
                                        ? 'ts-run-note'
                                        : language === 'python'
                                          ? 'python-run-note'
                                          : undefined
                                }
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    width="15"
                                    height="15"
                                    aria-hidden="true"
                                >
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                {isRunning ? 'Running...' : 'Run Code'}
                            </button>
                        )}
                    </div>
                </div>

                {/* CodeMirror editor (lazy, PR5) */}
                <div className="editor-body">
                    <CodeEditor
                        key={lessonId}
                        value={code}
                        onChange={next => {
                            setCode(next);
                            onCodeChange(next);
                        }}
                        language={langId}
                        readOnly={mode === 'readonly'}
                        theme={theme}
                        ariaLabel={`${LABEL_BY_LANGUAGE[language] ?? language} code editor${mode === 'readonly' ? ', read-only' : mode === 'preview' ? ', live CSS preview' : ''}. Press Escape to leave the editor.`}
                        onRun={mode === 'run' ? runCode : undefined}
                    />
                </div>
            </div>

            {/* Console Output */}
            <div
                className={`console-panel ${hasError ? 'has-error' : ''} ${!consoleOpen ? 'collapsed' : ''}`}
            >
                <div className="console-header">
                    <button
                        type="button"
                        className={`console-header-toggle ${consoleOpen && mode === 'run' ? 'has-clear' : ''}`}
                        id="console-toggle"
                        aria-expanded={consoleOpen}
                        aria-controls="console-body"
                        onClick={() => onConsoleOpenChange(!consoleOpen)}
                    >
                        <span className="console-header-left">
                            <span
                                className={`console-dot ${hasError ? 'error' : output.length ? 'active' : ''}`}
                                aria-hidden="true"
                            />
                            <span className="console-title">
                                {mode === 'preview' ? 'Preview' : 'Console Output'}
                            </span>
                        </span>
                        <span
                            className={`console-toggle-icon ${consoleOpen ? 'open' : ''}`}
                            aria-hidden="true"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                width="14"
                                height="14"
                                aria-hidden="true"
                            >
                                <polyline points="18 15 12 9 6 15" />
                            </svg>
                        </span>
                    </button>
                    {consoleOpen && mode === 'run' && (
                        <button
                            className="console-clear-btn"
                            onClick={clearOutput}
                            id="clear-console-btn"
                            aria-label="Clear console"
                        >
                            Clear
                        </button>
                    )}
                </div>

                <div className="console-body" id="console-body">
                    {consoleOpen &&
                        (mode === 'preview' ? (
                            <>
                                {output.length > 0 && (
                                    <div className="copy-feedback" role="status">
                                        {output[output.length - 1].text}
                                    </div>
                                )}
                                <CssPreview previewHtml={previewHtml ?? ''} css={previewCss} />
                            </>
                        ) : (
                            <>
                                {mode === 'run' && (
                                    <div className="stdin-box">
                                        <label htmlFor="stdin-input">Input lines</label>
                                        <textarea
                                            id="stdin-input"
                                            name="stdin-lines"
                                            className="stdin-input"
                                            rows={2}
                                            autoComplete="off"
                                            spellCheck={false}
                                            value={inputText}
                                            onChange={e => setInputText(e.target.value)}
                                            placeholder="One line per input() call"
                                        />
                                    </div>
                                )}
                                <div
                                    className="console-output"
                                    ref={outputRef}
                                    role="region"
                                    aria-label="Console output"
                                    tabIndex={0}
                                >
                                    {output.length === 0 ? (
                                        <span className="console-placeholder">
                                            {mode === 'readonly'
                                                ? 'Java lessons are read-only — copy the code to try it in your own JDK.'
                                                : '▶ Press "Run Code" to execute…'}
                                        </span>
                                    ) : (
                                        output.map((line, i) => (
                                            <div
                                                key={i}
                                                className={`console-line console-${line.type}`}
                                            >
                                                {line.type === 'error' && (
                                                    <span
                                                        className="console-line-icon"
                                                        aria-hidden="true"
                                                    >
                                                        ✕
                                                    </span>
                                                )}
                                                {line.type === 'warn' && (
                                                    <span
                                                        className="console-line-icon"
                                                        aria-hidden="true"
                                                    >
                                                        ⚠
                                                    </span>
                                                )}
                                                {line.type === 'log' && (
                                                    <span
                                                        className="console-line-icon"
                                                        aria-hidden="true"
                                                    >
                                                        ›
                                                    </span>
                                                )}
                                                <span className="console-line-text">
                                                    {line.text}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </>
                        ))}
                </div>

                <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                    {announcement}
                </p>
            </div>
        </div>
    );
}

export default CodeSandbox;

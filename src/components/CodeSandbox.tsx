import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { ComponentProps } from 'react';
import Editor from '@monaco-editor/react';
import type { RunMode } from '@/data/schema';
import { run } from '@/lib/runner/run';
import { runPython, splitInputLines } from '@/lib/runner/python';
import { CssPreview } from './CssPreview';

type EditorOptions = NonNullable<ComponentProps<typeof Editor>['options']>;

const MONACO_OPTIONS: EditorOptions = {
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    fontSize: 14,
    lineHeight: 22,
    fontFamily: '"Fira Code", "Courier New", monospace',
    fontLigatures: true,
    padding: { top: 16, bottom: 16 },
    scrollbar: { vertical: 'auto', horizontal: 'auto' },
    renderLineHighlight: 'line',
    wordWrap: 'on',
    tabSize: 2,
};

export interface CodeSandboxProps {
    starterCode: string;
    /** Draft to restore for this lesson, or the starter code when none. */
    initialCode: string;
    /** Monaco language id. */
    language: string;
    /** Used as key to reset editor on lesson change. */
    lessonId: string;
    /** Honest-execution mode for this track (PR4). */
    mode: RunMode;
    /** Preview-mode tracks only: HTML the user's CSS styles. */
    previewHtml?: string;
    consoleOpen: boolean;
    onConsoleOpenChange: (open: boolean) => void;
    onCodeChange: (code: string) => void;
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
 * CodeSandbox – Right-side pane: Monaco editor plus honest execution.
 * run modes execute in web workers (PR4); preview mode renders the CSS
 * preview; readonly mode is view-only with copy.
 */
function CodeSandbox({
    starterCode,
    initialCode,
    language,
    lessonId,
    mode,
    previewHtml,
    consoleOpen,
    onConsoleOpenChange,
    onCodeChange,
}: CodeSandboxProps) {
    const [code, setCode] = useState(initialCode);
    const [output, setOutput] = useState<OutputLine[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [inputText, setInputText] = useState('');
    const [previewCss, setPreviewCss] = useState(initialCode);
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

    const runCode = useCallback(async () => {
        if (mode !== 'run') return;
        setIsRunning(true);
        setHasError(false);
        onConsoleOpenChange(true); // Open console when running code
        const timestamp = new Date().toLocaleTimeString();
        const systemLine: OutputLine = { type: 'system', text: `▶ Ran at ${timestamp}` };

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
        } catch (err) {
            setOutput([
                systemLine,
                {
                    type: 'error',
                    text: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
                },
            ]);
            setHasError(true);
        }

        setIsRunning(false);
        setTimeout(() => {
            if (outputRef.current) {
                outputRef.current.scrollTop = outputRef.current.scrollHeight;
            }
        }, 50);
    }, [code, language, mode, inputText, onConsoleOpenChange]);

    const copyCode = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(code);
            setOutput([{ type: 'system', text: COPY.copied }]);
            onConsoleOpenChange(true);
        } catch {
            setOutput([
                { type: 'error', text: 'Error: clipboard unavailable in this browser context' },
            ]);
            setHasError(true);
            onConsoleOpenChange(true);
        }
    }, [code, onConsoleOpenChange]);

    const clearOutput = () => {
        setOutput([]);
        setHasError(false);
    };

    const resetCode = () => {
        setCode(starterCode);
        onCodeChange(starterCode);
        setOutput([]);
        setHasError(false);
    };

    return (
        <div className="sandbox-pane">
            {/* Editor Window */}
            <div className="editor-window">
                {/* Editor Header */}
                <div className="editor-header">
                    <div className="editor-tabs">
                        <button className="editor-tab active" id="editor-tab-main">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                width="13"
                                height="13"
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
                        </button>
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
                                >
                                    <polyline points="1 4 1 10 7 10" />
                                    <path d="M3.51 15a9 9 0 1 0 .49-4.5" />
                                </svg>
                            </button>
                        )}
                        {mode === 'preview' && (
                            <span className="mode-badge">{COPY.previewBadge}</span>
                        )}
                        {mode === 'readonly' && (
                            <>
                                <span className="mode-badge">{COPY.readonlyBadge}</span>
                                <button
                                    className="btn btn-ghost"
                                    onClick={copyCode}
                                    id="copy-code-btn"
                                    aria-label="Copy code"
                                >
                                    Copy code
                                </button>
                            </>
                        )}
                        {mode === 'run' && language === 'typescript' && (
                            <span className="run-note">{COPY.tsNote}</span>
                        )}
                        {mode === 'run' && (
                            <button
                                className={`btn btn-run ${isRunning ? 'running' : ''}`}
                                onClick={runCode}
                                disabled={isRunning}
                                id="run-code-btn"
                                aria-label="Run code"
                            >
                                <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                {isRunning ? 'Running...' : 'Run Code'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Monaco Editor */}
                <div className="editor-body">
                    <Editor
                        key={lessonId}
                        height="100%"
                        language={language}
                        theme="vs-dark"
                        value={code}
                        onChange={val => {
                            const next = val ?? '';
                            setCode(next);
                            onCodeChange(next);
                        }}
                        options={{ ...MONACO_OPTIONS, readOnly: mode === 'readonly' }}
                        loading={<div className="editor-loading">Loading editor…</div>}
                    />
                </div>
            </div>

            {/* Console Output */}
            <div
                className={`console-panel ${hasError ? 'has-error' : ''} ${!consoleOpen ? 'collapsed' : ''}`}
            >
                <div
                    className="console-header"
                    onClick={() => onConsoleOpenChange(!consoleOpen)}
                    style={{ cursor: 'pointer' }}
                >
                    <div className="console-header-left">
                        <span
                            className={`console-dot ${hasError ? 'error' : output.length ? 'active' : ''}`}
                        />
                        <span className="console-title">
                            {mode === 'preview' ? 'Preview' : 'Console Output'}
                        </span>
                    </div>
                    <div className="console-header-right">
                        {consoleOpen && mode === 'run' && (
                            <button
                                className="console-clear-btn"
                                onClick={e => {
                                    e.stopPropagation();
                                    clearOutput();
                                }}
                                id="clear-console-btn"
                                aria-label="Clear console"
                            >
                                Clear
                            </button>
                        )}
                        <span className={`console-toggle-icon ${consoleOpen ? 'open' : ''}`}>
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                width="14"
                                height="14"
                            >
                                <polyline points="18 15 12 9 6 15" />
                            </svg>
                        </span>
                    </div>
                </div>
                {consoleOpen &&
                    (mode === 'preview' ? (
                        <CssPreview previewHtml={previewHtml ?? ''} css={previewCss} />
                    ) : (
                        <>
                            {mode === 'run' && language === 'python' && (
                                <div className="stdin-box">
                                    <label htmlFor="stdin-input">Input lines</label>
                                    <textarea
                                        id="stdin-input"
                                        className="stdin-input"
                                        rows={2}
                                        value={inputText}
                                        onChange={e => setInputText(e.target.value)}
                                        placeholder="One line per input() call"
                                    />
                                </div>
                            )}
                            <div
                                className="console-output"
                                ref={outputRef}
                                aria-live="polite"
                                aria-label="Console output"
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
                                                <span className="console-line-icon">✕</span>
                                            )}
                                            {line.type === 'warn' && (
                                                <span className="console-line-icon">⚠</span>
                                            )}
                                            {line.type === 'log' && (
                                                <span className="console-line-icon">›</span>
                                            )}
                                            <span className="console-line-text">{line.text}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </>
                    ))}
            </div>
        </div>
    );
}

export default CodeSandbox;

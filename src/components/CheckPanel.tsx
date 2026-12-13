import { useEffect, useRef, useState } from 'react';
import type { CheckSpec } from '@/data/schema';
import { CHECK_COPY } from '@/lib/copy';
import { runLessonCheck, type CheckLanguage } from '@/lib/checks/runCheck';
import type { CheckResult } from '@/lib/checks/compare';

export interface CheckPanelProps {
    check: CheckSpec;
    code: string;
    language: CheckLanguage;
    hints?: [string, string];
    solution?: string;
    revealedHints: number;
    passed: boolean;
    canCheck: boolean;
    onRevealHint: () => void;
    onPass: () => void;
    onUseSolution: (code: string) => void;
}

const MAX_LINES = 20;

function preview(text: string): { text: string; more: number } {
    const lines = text.split('\n');
    return {
        text: lines.slice(0, MAX_LINES).join('\n') || CHECK_COPY.noOutput,
        more: Math.max(0, lines.length - MAX_LINES),
    };
}

/**
 * CheckPanel (PR10/T95): runs the lesson check through the PR4 worker and
 * shows a bounded expected/actual diff. Hints reveal progressively and the
 * solution needs an explicit confirmation. Tokens only; no raw colours.
 */
function CheckPanel({
    check,
    code,
    language,
    hints,
    solution,
    revealedHints,
    passed,
    canCheck,
    onRevealHint,
    onPass,
    onUseSolution,
}: CheckPanelProps) {
    const [checking, setChecking] = useState(false);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<CheckResult | null>(null);
    const [failure, setFailure] = useState('');
    const [announcement, setAnnouncement] = useState('');
    const [confirmSolution, setConfirmSolution] = useState(false);
    const [showSolution, setShowSolution] = useState(false);
    const [copied, setCopied] = useState('');
    const [focusHint, setFocusHint] = useState(0);
    const [attempted, setAttempted] = useState(false);
    const announceTimer = useRef<number | undefined>(undefined);
    const confirmRef = useRef<HTMLButtonElement>(null);
    const solutionRef = useRef<HTMLPreElement>(null);

    useEffect(() => () => window.clearTimeout(announceTimer.current), []);

    // Re-announce identical consecutive results rather than silently no-op.
    const announce = (text: string) => {
        window.clearTimeout(announceTimer.current);
        setAnnouncement('');
        announceTimer.current = window.setTimeout(() => setAnnouncement(text), 50);
    };

    useEffect(() => {
        if (confirmSolution) confirmRef.current?.focus();
    }, [confirmSolution]);

    useEffect(() => {
        if (showSolution) solutionRef.current?.focus();
    }, [showSolution]);

    useEffect(() => {
        if (focusHint > 0) {
            document.getElementById(`check-hint-${focusHint}`)?.focus();
        }
    }, [focusHint, revealedHints]);

    const canRun = canCheck || attempted;

    const runCheck = async () => {
        if (checking || !canRun) return;
        setChecking(true);
        setLoading(false);
        setResult(null);
        setFailure('');
        announce(CHECK_COPY.checking);
        try {
            const next = await runLessonCheck(code, language, check, {
                onLoading: () => {
                    setLoading(true);
                    announce(CHECK_COPY.loadingPython);
                },
            });
            setResult(next);
            announce(
                next.pass ? CHECK_COPY.checkPassedAnnouncement : CHECK_COPY.checkFailedAnnouncement,
            );
            if (next.pass) onPass();
        } catch (err) {
            setFailure(err instanceof Error ? `${err.name}: ${err.message}` : String(err));
            announce(CHECK_COPY.checkErrorAnnouncement);
        } finally {
            setChecking(false);
            setLoading(false);
        }
    };

    const copySolution = async () => {
        if (!solution) return;
        try {
            await navigator.clipboard.writeText(solution);
            setCopied(CHECK_COPY.copied);
        } catch {
            setCopied(CHECK_COPY.copyFailed);
        }
    };

    const expected = result ? preview(result.expected) : null;
    const actual = result ? preview(result.actual) : null;

    return (
        <section className="check-panel" id="check-panel" aria-labelledby="check-title">
            <div className="check-head">
                <h3 className="check-title" id="check-title">
                    {CHECK_COPY.title}
                </h3>
                {passed && <span className="check-badge">{CHECK_COPY.passedLabel}</span>}
                <button
                    type="button"
                    className="btn btn-primary check-btn"
                    id="check-btn"
                    onClick={runCheck}
                    disabled={checking || !canRun}
                    aria-describedby="check-announcer"
                    title={!canRun ? CHECK_COPY.checkEditFirst : undefined}
                >
                    {checking
                        ? loading
                            ? CHECK_COPY.loadingPython
                            : CHECK_COPY.checking
                        : CHECK_COPY.button}
                </button>
            </div>

            <p className="sr-only" id="check-announcer" role="status" aria-live="polite">
                {announcement}
            </p>

            {!canRun && <p className="check-note">{CHECK_COPY.checkEditFirst}</p>}
            {language === 'typescript' && <p className="check-note">{CHECK_COPY.tsNoTypeCheck}</p>}

            {failure && (
                <div className="check-result fail">
                    <p className="check-result-title">{CHECK_COPY.errorLabel}</p>
                    <pre className="check-pre">{failure}</pre>
                </div>
            )}

            {result && (
                <div className={`check-result ${result.pass ? 'pass' : 'fail'}`}>
                    <p className="check-result-title">
                        {result.pass ? CHECK_COPY.passTitle : CHECK_COPY.failTitle}
                    </p>
                    {result.pass && <p>{CHECK_COPY.passBody}</p>}
                    {!result.pass && (
                        <div className="check-diff">
                            {result.mode === 'contains' && result.missing ? (
                                <>
                                    <p className="check-label">{CHECK_COPY.missingLabel}</p>
                                    <ul className="check-missing">
                                        {result.missing.map((item, index) => (
                                            <li key={`${item}-${index}`}>
                                                <code>{item}</code>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            ) : null}
                            <div className="check-diff-grid">
                                <div>
                                    <p className="check-label">{CHECK_COPY.expectedLabel}</p>
                                    <pre className="check-pre">{expected?.text}</pre>
                                    {expected && expected.more > 0 && (
                                        <p className="check-more">
                                            {CHECK_COPY.moreLines(expected.more)}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <p className="check-label">{CHECK_COPY.actualLabel}</p>
                                    <pre className="check-pre">{actual?.text}</pre>
                                    {actual && actual.more > 0 && (
                                        <p className="check-more">
                                            {CHECK_COPY.moreLines(actual.more)}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {hints && (
                <div className="check-hints">
                    <h4 className="check-subtitle">{CHECK_COPY.hintsTitle}</h4>
                    {revealedHints < 2 && (
                        <button
                            type="button"
                            className="btn btn-ghost"
                            id="hint-btn"
                            onClick={() => {
                                setFocusHint(Math.min(2, revealedHints + 1));
                                onRevealHint();
                            }}
                        >
                            {revealedHints === 0 ? CHECK_COPY.hint1 : CHECK_COPY.hint2}
                        </button>
                    )}
                    {revealedHints >= 1 && (
                        <div className="check-hint" id="check-hint-1" tabIndex={-1}>
                            <p className="check-label">{CHECK_COPY.hintRevealed} 1</p>
                            <p>{hints[0]}</p>
                        </div>
                    )}
                    {revealedHints >= 2 && (
                        <div className="check-hint" id="check-hint-2" tabIndex={-1}>
                            <p className="check-label">{CHECK_COPY.hintRevealed} 2</p>
                            <p>{hints[1]}</p>
                        </div>
                    )}
                </div>
            )}

            {solution && (
                <div className="check-solution">
                    <button
                        type="button"
                        className="btn btn-ghost"
                        id="solution-btn"
                        aria-expanded={confirmSolution || showSolution}
                        disabled={confirmSolution || showSolution}
                        onClick={() => setConfirmSolution(true)}
                    >
                        {CHECK_COPY.solutionButton}
                    </button>
                    {confirmSolution && !showSolution && (
                        <div
                            className="check-confirm"
                            role="group"
                            aria-label={CHECK_COPY.solutionConfirmTitle}
                        >
                            <p className="check-confirm-title">{CHECK_COPY.solutionConfirmTitle}</p>
                            <p>{CHECK_COPY.solutionConfirmBody}</p>
                            <div className="check-confirm-actions">
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    id="solution-confirm-btn"
                                    ref={confirmRef}
                                    onClick={() => {
                                        setShowSolution(true);
                                        setConfirmSolution(false);
                                    }}
                                >
                                    {CHECK_COPY.solutionConfirm}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    onClick={() => setConfirmSolution(false)}
                                >
                                    {CHECK_COPY.cancel}
                                </button>
                            </div>
                        </div>
                    )}
                    {showSolution && (
                        <div className="check-solution-body">
                            <p className="check-label">{CHECK_COPY.solutionLabel}</p>
                            <pre
                                className="check-pre check-solution-code"
                                tabIndex={0}
                                ref={solutionRef}
                            >
                                {solution}
                            </pre>
                            <div className="check-confirm-actions">
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    id="use-solution-btn"
                                    onClick={() => {
                                        setAttempted(true);
                                        onUseSolution(solution);
                                    }}
                                >
                                    {CHECK_COPY.useSolution}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    id="copy-solution-btn"
                                    onClick={copySolution}
                                >
                                    {CHECK_COPY.copy}
                                </button>
                                {copied && (
                                    <span className="check-more" role="status">
                                        {copied}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default CheckPanel;

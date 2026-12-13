import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import type { Lesson, RunMode } from '@/data/schema';
import SyntaxTable from './SyntaxTable';
import { LessonIcon } from './icons';
import CheckPanel from './CheckPanel';
import RevealAnswer from './RevealAnswer';
import { CHECK_COPY } from '@/lib/copy';
import type { CheckLanguage } from '@/lib/checks/runCheck';

export interface LessonPanelProps {
    lesson: Lesson | null;
    onNext: () => void;
    onPrev: () => void;
    onManualComplete: () => void;
    isCompleted: boolean;
    hasNext: boolean;
    hasPrev: boolean;
    /** Ticked guidance steps for this lesson (PR9/T87). */
    checkedSteps?: string[];
    onToggleStep?: (index: number) => void;
    /** PR10 check/run state. */
    mode: RunMode;
    code: string;
    checkLanguage: CheckLanguage;
    isPassed: boolean;
    hintsRevealed: number;
    onRevealHint: () => void;
    onCheckPass: () => void;
    onUseSolution: (code: string) => void;
    hasEditedCode: boolean;
    /** Mobile tab semantics (`role=tabpanel`, `hidden`) from App (PR8/T79). */
    panelProps?: HTMLAttributes<HTMLElement>;
    /** Stable `lang/lesson` key for cross-track check/reveal state. */
    lessonKey: string;
}

/** LessonPanel – Reusable lesson content display component. */
function LessonPanel({
    lesson,
    onNext,
    onPrev,
    onManualComplete,
    isCompleted,
    hasNext,
    hasPrev,
    checkedSteps = [],
    onToggleStep,
    mode,
    code,
    checkLanguage,
    isPassed,
    hintsRevealed,
    onRevealHint,
    onCheckPass,
    onUseSolution,
    hasEditedCode,
    panelProps,
    lessonKey,
}: LessonPanelProps) {
    const panelRef = useRef<HTMLElement>(null);
    const [confirmLesson, setConfirmLesson] = useState<string | null>(null);

    // A new lesson starts at its heading, even when the previous one was
    // scrolled (mobile pane scroller or the desktop lesson column).
    useEffect(() => {
        if (panelRef.current) panelRef.current.scrollTop = 0;
    }, [lesson?.id]);

    if (!lesson) return null;
    const { content } = lesson;

    return (
        <section
            className="lesson-panel"
            aria-labelledby="lesson-heading"
            ref={panelRef}
            {...panelProps}
        >
            <div className="lesson-panel-inner">
                {/* Breadcrumb */}
                <nav className="lesson-breadcrumb" aria-label="Breadcrumb">
                    <span>Course</span>
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        width="12"
                        height="12"
                        aria-hidden="true"
                    >
                        <polyline points="9 18 15 12 9 6" />
                    </svg>
                    <span>{lesson.title}</span>
                </nav>

                {/* Heading */}
                <h1 className="lesson-heading" id="lesson-heading">
                    {content.heading}
                </h1>

                {/* Intro Paragraph */}
                <p className="lesson-intro">{content.intro}</p>

                {/* Concept Callout */}
                <div className="lesson-callout concept" role="note">
                    <span className="callout-label">CONCEPT</span>
                    <p>{content.concept}</p>
                </div>

                {/* Task */}
                <h2 className="lesson-section-title">Your Task</h2>
                <p className="lesson-task">{content.task}</p>

                {/* Checklist: real checkboxes; ticks are guidance, not a gate. */}
                <ul className="task-checklist">
                    {content.steps.map((step, i) => (
                        <li key={i} className="task-checklist-item">
                            <label className="task-check-row">
                                <input
                                    type="checkbox"
                                    className="task-check"
                                    checked={checkedSteps.includes(String(i))}
                                    onChange={() => onToggleStep?.(i)}
                                />
                                <span>{step}</span>
                            </label>
                        </li>
                    ))}
                </ul>

                {mode === 'run' && lesson.check && (
                    <CheckPanel
                        key={lessonKey}
                        check={lesson.check}
                        code={code}
                        language={checkLanguage}
                        hints={lesson.hints}
                        solution={lesson.solution}
                        revealedHints={hintsRevealed}
                        passed={isPassed}
                        canCheck={hasEditedCode}
                        onRevealHint={onRevealHint}
                        onPass={onCheckPass}
                        onUseSolution={onUseSolution}
                    />
                )}

                {mode === 'readonly' && lesson.answer && (
                    <RevealAnswer key={lessonKey} answer={lesson.answer} />
                )}

                {/* Example Code Block */}
                <h2 className="lesson-section-title">Example</h2>
                <div className="code-example-block">
                    <div className="code-example-header">
                        <span className="code-file-label">example</span>
                    </div>
                    <pre className="code-example-pre">
                        <code>{content.example}</code>
                    </pre>
                </div>

                {/* Syntax Reference Table */}
                {content.syntaxTable && content.syntaxTable.length > 0 && (
                    <>
                        <h2 className="lesson-section-title">Syntax Reference</h2>
                        <SyntaxTable rows={content.syntaxTable} />
                    </>
                )}

                {/* Navigation Footer */}
                <div className="lesson-footer">
                    <button
                        className="btn btn-ghost"
                        onClick={onPrev}
                        disabled={!hasPrev}
                        id="prev-lesson-btn"
                        aria-label="Previous lesson"
                    >
                        ← Previous
                    </button>
                    {mode !== 'readonly' && (
                        <>
                            {isCompleted ? (
                                <button
                                    className="btn btn-success"
                                    disabled
                                    id="manual-complete-btn"
                                    aria-label={CHECK_COPY.manualCompleted}
                                >
                                    {CHECK_COPY.manualCompleted}
                                </button>
                            ) : mode === 'preview' ? (
                                <>
                                    <button
                                        className="btn btn-ghost"
                                        onClick={onManualComplete}
                                        disabled={!hasEditedCode}
                                        id="manual-complete-btn"
                                        aria-describedby="css-manual-guard"
                                    >
                                        {CHECK_COPY.cssComplete}
                                    </button>
                                    <span className="sr-only" id="css-manual-guard">
                                        {CHECK_COPY.cssGuard}
                                    </span>
                                </>
                            ) : (
                                <button
                                    className="btn btn-ghost"
                                    onClick={() => setConfirmLesson(lessonKey)}
                                    id="manual-complete-btn"
                                >
                                    {CHECK_COPY.manualRun}
                                </button>
                            )}
                        </>
                    )}
                    {confirmLesson === lessonKey && mode === 'run' && !isCompleted && (
                        <div
                            className="manual-confirm"
                            role="group"
                            aria-labelledby="manual-confirm-title"
                        >
                            <p className="manual-confirm-title" id="manual-confirm-title">
                                {CHECK_COPY.manualConfirmTitle}
                            </p>
                            <p>{CHECK_COPY.manualConfirmBody}</p>
                            <div className="check-confirm-actions">
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    id="confirm-manual-complete-btn"
                                    onClick={() => {
                                        setConfirmLesson(null);
                                        onManualComplete();
                                    }}
                                >
                                    {CHECK_COPY.manualConfirm}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    onClick={() => setConfirmLesson(null)}
                                >
                                    {CHECK_COPY.cancel}
                                </button>
                            </div>
                        </div>
                    )}
                    {hasNext ? (
                        <button
                            className="btn btn-primary"
                            onClick={onNext}
                            id="next-lesson-btn"
                            aria-label="Next lesson"
                        >
                            Next Lesson →
                        </button>
                    ) : isCompleted ? (
                        <span className="lesson-complete-note">
                            <LessonIcon name="trophy" size={20} /> Course complete
                        </span>
                    ) : null}
                </div>
            </div>
        </section>
    );
}

export default LessonPanel;

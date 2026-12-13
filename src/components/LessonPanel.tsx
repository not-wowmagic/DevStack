import { useEffect, useRef, type HTMLAttributes } from 'react';
import type { Lesson } from '@/data/schema';
import SyntaxTable from './SyntaxTable';
import { LessonIcon } from './icons';

export interface LessonPanelProps {
    lesson: Lesson | null;
    onNext: () => void;
    onPrev: () => void;
    onManualComplete: () => void;
    isCompleted: boolean;
    hasNext: boolean;
    hasPrev: boolean;
    /** Mobile tab semantics (`role=tabpanel`, `hidden`) from App (PR8/T79). */
    panelProps?: HTMLAttributes<HTMLElement>;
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
    panelProps,
}: LessonPanelProps) {
    const panelRef = useRef<HTMLElement>(null);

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
            aria-label="Lesson content"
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
                    >
                        <polyline points="9 18 15 12 9 6" />
                    </svg>
                    <span>{lesson.title}</span>
                </nav>

                {/* Heading */}
                <h1 className="lesson-heading">{content.heading}</h1>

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

                {/* Checklist */}
                <ul className="task-checklist">
                    {content.steps.map((step, i) => (
                        <li key={i} className="task-checklist-item">
                            <span className="task-check" aria-hidden="true" />
                            <span>{step}</span>
                        </li>
                    ))}
                </ul>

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
                    <button
                        className={`btn ${isCompleted ? 'btn-success' : 'btn-ghost'}`}
                        onClick={onManualComplete}
                        disabled={isCompleted}
                        id="manual-complete-btn"
                        aria-label="Mark lesson complete"
                    >
                        {isCompleted ? 'Completed' : 'Mark complete'}
                    </button>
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

import { useEffect, useRef, useState } from 'react';
import { CHECK_COPY } from '@/lib/copy';

export interface RevealAnswerProps {
    answer: string;
}

/** PR10/T99: read-only tracks reveal the expected outcome; nothing is graded. */
function RevealAnswer({ answer }: RevealAnswerProps) {
    const [shown, setShown] = useState(false);
    const answerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (shown) {
            answerRef.current?.focus();
            answerRef.current?.scrollIntoView({ block: 'nearest' });
        }
    }, [shown]);

    return (
        <section className="check-panel reveal-answer" aria-labelledby="reveal-title">
            <div className="check-head">
                <h3 className="check-title" id="reveal-title">
                    {CHECK_COPY.revealAnswer}
                </h3>
                <button
                    type="button"
                    className="btn btn-primary"
                    id="reveal-answer-btn"
                    aria-expanded={shown}
                    aria-controls="answer-body"
                    disabled={shown}
                    onClick={() => setShown(true)}
                >
                    {CHECK_COPY.revealAnswer}
                </button>
            </div>
            {shown && (
                <div
                    id="answer-body"
                    className="check-result pass"
                    ref={answerRef}
                    tabIndex={-1}
                    aria-label={CHECK_COPY.answerLabel}
                >
                    <p className="check-label">{CHECK_COPY.answerLabel}</p>
                    <pre className="check-pre">{answer}</pre>
                </div>
            )}
        </section>
    );
}

export default RevealAnswer;

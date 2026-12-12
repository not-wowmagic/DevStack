import type { Lesson } from '@/data/schema';
import { progressPercent } from '../lib/lessonUtils';
import { LessonIcon } from './icons';

export interface SidebarProps {
    /** Visible (possibly search-filtered) lessons. */
    lessons: Lesson[];
    /** Full track lesson count — the only honest progress denominator. */
    totalCount: number;
    completedCount: number;
    passedIds: Set<string>;
    manualIds: Set<string>;
    activeLesson: string;
    onSelectLesson: (id: string) => void;
    language: string;
    searchQuery: string;
}

/** Sidebar – Vertical lesson navigation menu. */
function Sidebar({
    lessons,
    totalCount,
    completedCount,
    passedIds,
    manualIds,
    activeLesson,
    onSelectLesson,
    language,
    searchQuery,
}: SidebarProps) {
    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <p className="sidebar-course-label">Course Map</p>
                <h2 className="sidebar-course-title">
                    {language.charAt(0).toUpperCase() + language.slice(1)} 101
                </h2>
                <div className="sidebar-progress">
                    <div
                        className="sidebar-progress-fill"
                        style={{
                            width: `${progressPercent(completedCount, totalCount)}%`,
                        }}
                    />
                </div>
                <p className="sidebar-progress-label">
                    {completedCount} / {totalCount} complete
                </p>
                {searchQuery.trim() && (
                    <p className="sidebar-search-count">
                        {lessons.length} matching lesson{lessons.length === 1 ? '' : 's'}
                    </p>
                )}
            </div>

            <nav className="sidebar-nav" aria-label="Lesson navigation">
                {lessons.map(lesson => {
                    const isActive = lesson.id === activeLesson;
                    const isPassed = passedIds.has(lesson.id) && !isActive;
                    const isManual = !isPassed && manualIds.has(lesson.id) && !isActive;
                    return (
                        <button
                            key={lesson.id}
                            id={`lesson-btn-${lesson.id}`}
                            className={`sidebar-item ${isActive ? 'active' : ''} ${isPassed ? 'done' : ''} ${isManual ? 'manual' : ''}`}
                            onClick={() => onSelectLesson(lesson.id)}
                            aria-current={isActive ? 'page' : undefined}
                        >
                            <span className="sidebar-item-icon">
                                {isPassed ? (
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                        width="14"
                                        height="14"
                                    >
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                ) : isManual ? (
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                        width="14"
                                        height="14"
                                        aria-label="Completed manually"
                                    >
                                        <circle cx="12" cy="12" r="8" />
                                    </svg>
                                ) : (
                                    <LessonIcon name={lesson.icon} />
                                )}
                            </span>
                            <span className="sidebar-item-title">{lesson.title}</span>
                            {isActive && <span className="sidebar-item-dot" />}
                        </button>
                    );
                })}
                {lessons.length === 0 && searchQuery.trim() && (
                    <p className="sidebar-empty" role="status">
                        No lessons match “{searchQuery.trim()}”.
                    </p>
                )}
            </nav>

            <div className="sidebar-footer">
                <button className="btn-sidebar-action" id="view-docs-btn">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        width="16"
                        height="16"
                    >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                    </svg>
                    View Documentation
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;

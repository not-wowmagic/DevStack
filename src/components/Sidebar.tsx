import type { ReactNode } from 'react';
import { languages } from '@/data/index';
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
    /** PR12 ProfilePanel mount point (empty for other callers). */
    profile?: ReactNode;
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
    profile,
}: SidebarProps) {
    const courseLabel = languages.find(item => item.id === language)?.label ?? language;
    return (
        <aside className="sidebar" aria-label="Course">
            <div className="sidebar-header">
                <p className="sidebar-course-label">Course Map</p>
                <h2 className="sidebar-course-title">{courseLabel} 101</h2>
                <div
                    className="sidebar-progress"
                    role="progressbar"
                    aria-label="Course progress"
                    aria-valuemin={0}
                    aria-valuemax={Math.max(totalCount, 1)}
                    aria-valuenow={completedCount}
                >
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
                                        aria-hidden="true"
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
                                        aria-hidden="true"
                                    >
                                        <circle cx="12" cy="12" r="8" />
                                    </svg>
                                ) : (
                                    <LessonIcon name={lesson.icon} />
                                )}
                            </span>
                            <span className="sidebar-item-title">{lesson.title}</span>
                            {(isPassed || isManual) && (
                                <span className="sr-only">
                                    {isPassed ? ' (passed)' : ' (completed)'}
                                </span>
                            )}
                            {isActive && <span className="sidebar-item-dot" aria-hidden="true" />}
                        </button>
                    );
                })}
                {lessons.length === 0 && searchQuery.trim() && (
                    <p className="sidebar-empty" role="status">
                        No lessons match “{searchQuery.trim()}”.
                    </p>
                )}
            </nav>

            {/* PR12 mounts ProfilePanel here. */}
            <div id="profile-panel-slot" className="profile-slot">
                {profile}
            </div>
        </aside>
    );
}

export default Sidebar;

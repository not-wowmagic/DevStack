import type { ReactNode } from 'react';
import type { IconName } from '@/data/schema';

// PR2/T21: typed SVG icon set replacing emoji lesson icons. Stroke
// currentColor, 16px by default (20px where the layout calls for it).

const PATHS: Record<IconName, ReactNode> = {
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
    ),
    moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />,
    book: (
        <>
            <path d="M5 3h14v18H5z" />
            <path d="M9 3v18" />
        </>
    ),
    box: (
        <>
            <path d="M3 8l9-4 9 4v8l-9 4-9-4z" />
            <path d="M3 8l9 4 9-4" />
            <path d="M12 12v8" />
        </>
    ),
    gear: (
        <>
            <circle cx="12" cy="12" r="3.2" />
            <path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" />
        </>
    ),
    list: (
        <>
            <path d="M9 6h11M9 12h11M9 18h11" />
            <circle cx="4.5" cy="6" r="1.1" fill="currentColor" stroke="none" />
            <circle cx="4.5" cy="12" r="1.1" fill="currentColor" stroke="none" />
            <circle cx="4.5" cy="18" r="1.1" fill="currentColor" stroke="none" />
        </>
    ),
    folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
    refresh: (
        <>
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
        </>
    ),
    building: (
        <>
            <path d="M5 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17" />
            <path d="M15 9h3a1 1 0 0 1 1 1v11" />
            <path d="M3 21h18" />
            <path d="M8 7h2M8 11h2M8 15h2" />
        </>
    ),
    ruler: (
        <>
            <path d="M3.5 16.5L16.5 3.5l4 4L7.5 20.5z" />
            <path d="M8 16l1.5 1.5M11 13l1.5 1.5M14 10l1.5 1.5" />
        </>
    ),
    palette: (
        <>
            <circle cx="12" cy="12" r="9" />
            <circle cx="8.5" cy="9" r="1" fill="currentColor" stroke="none" />
            <circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none" />
            <circle cx="15" cy="10" r="1" fill="currentColor" stroke="none" />
            <circle cx="8" cy="14.5" r="1" fill="currentColor" stroke="none" />
        </>
    ),
    trophy: (
        <>
            <path d="M8 21h8M12 17v4" />
            <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
            <path d="M7 6H4a1 1 0 0 0-1 1c0 2 1.5 3.5 4 3.5M17 6h3a1 1 0 0 1 1 1c0 2-1.5 3.5-4 3.5" />
        </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    search: (
        <>
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </>
    ),
    close: <path d="M6 6l12 12M18 6L6 18" />,
};

export interface LessonIconProps {
    name: IconName;
    size?: 16 | 20;
}

export function LessonIcon({ name, size = 16 }: LessonIconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            width={size}
            height={size}
            aria-hidden="true"
        >
            {PATHS[name]}
        </svg>
    );
}

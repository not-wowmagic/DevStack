import { useEffect, useRef, type ReactNode } from 'react';
import { LessonIcon } from './icons';

export interface MobileDrawerProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    onClose: () => void;
    /** Opened from the search affordance focuses search; from the menu, close. */
    initialFocus?: 'search' | 'close';
    /** The lesson rail (Sidebar) rendered inside the drawer. */
    children: ReactNode;
}

const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * MobileDrawer (PR8/T78): modal lesson navigation under 900px.
 * - Focus starts on `initialFocus` (Close from the menu button, Search from
 *   the search affordance) and returns to the connected, visible trigger on
 *   unmount.
 * - Escape and an overlay click close it.
 * - Tab is trapped inside the panel; aria-modal hides the background from AT.
 * - The body already has `overflow: hidden`; the fixed overlay covers the only
 *   scroller (`.main-view`), which is `inert` while open, so nothing scrolls
 *   behind the drawer. Opening it never shifts the page.
 */
function MobileDrawer({
    searchQuery,
    onSearchChange,
    onClose,
    initialFocus = 'close',
    children,
}: MobileDrawerProps) {
    const panelRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        previousFocusRef.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        (initialFocus === 'search' ? searchRef.current : closeRef.current)?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                onClose();
                return;
            }
            if (event.key !== 'Tab' || !panelRef.current) return;

            const nodes = Array.from(
                panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
            ).filter(node => node.offsetParent !== null);
            if (nodes.length === 0) return;

            const first = nodes[0];
            const last = nodes[nodes.length - 1];
            const active = document.activeElement as HTMLElement | null;
            const inside = active ? panelRef.current.contains(active) : false;

            if (event.shiftKey && (active === first || !inside)) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (active === last || !inside)) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', onKeyDown, true);
        return () => {
            document.removeEventListener('keydown', onKeyDown, true);
            document.body.style.overflow = previousOverflow;
            const previous = previousFocusRef.current;
            // The trigger may be display:none after a resize past 900px.
            if (previous?.isConnected && previous.offsetParent !== null) previous.focus();
        };
    }, [onClose, initialFocus]);

    return (
        <div
            className="drawer-overlay"
            onMouseDown={event => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                className="drawer-panel"
                id="lesson-drawer"
                role="dialog"
                aria-modal="true"
                aria-labelledby="drawer-title"
                ref={panelRef}
            >
                <div className="drawer-header">
                    <h2 className="drawer-title" id="drawer-title">
                        Lessons
                    </h2>
                    <button
                        type="button"
                        className="drawer-close"
                        id="drawer-close"
                        aria-label="Close lesson menu"
                        onClick={onClose}
                        ref={closeRef}
                    >
                        <LessonIcon name="close" size={20} />
                    </button>
                </div>

                <div className="drawer-search">
                    <div className="search-box">
                        <svg
                            className="search-icon"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                        >
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input
                            ref={searchRef}
                            type="search"
                            className="search-input"
                            id="drawer-search"
                            placeholder="Search lessons..."
                            aria-label="Search lessons"
                            value={searchQuery}
                            onChange={event => onSearchChange(event.target.value)}
                        />
                    </div>
                </div>

                {children}
            </div>
        </div>
    );
}

export default MobileDrawer;

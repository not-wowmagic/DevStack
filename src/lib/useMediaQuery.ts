import { useEffect, useState } from 'react';

/**
 * Live media-query match (PR8/T79/T83). Used to decide layout semantics that
 * CSS alone cannot express: the Lesson/Code tablist and `hidden` panes only
 * exist on phones, while 768px+ keeps both panes visible.
 */
export function useMediaQuery(query: string): boolean {
    const [matches, setMatches] = useState(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            return false;
        }
        return window.matchMedia(query).matches;
    });

    useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            return;
        }
        const media = window.matchMedia(query);
        const update = () => setMatches(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, [query]);

    return matches;
}

import { useRef } from 'react';
import type { LanguageId, LanguageMeta } from '@/data/schema';
import type { Theme } from '@/lib/persistence';
import { LessonIcon } from './icons';

export interface TopNavProps {
    selectedLanguage: LanguageId;
    onLanguageChange: (langId: LanguageId) => void;
    languages: LanguageMeta[];
    searchQuery: string;
    onSearchChange: (query: string) => void;
    theme: Theme;
    onThemeToggle: () => void;
    /** Drawer state drives the menu button's aria-expanded (PR8/T78). */
    drawerOpen: boolean;
    onOpenDrawer: () => void;
    /** T88/T89: both search affordances open the command palette. */
    onOpenPalette: () => void;
    paletteOpen: boolean;
}

/** TopNav – The persistent navigation bar. */
function TopNav({
    selectedLanguage,
    onLanguageChange,
    languages,
    searchQuery,
    onSearchChange,
    theme,
    onThemeToggle,
    drawerOpen,
    onOpenDrawer,
    onOpenPalette,
    paletteOpen,
}: TopNavProps) {
    const searchRef = useRef<HTMLInputElement>(null);

    const clearSearch = () => {
        onSearchChange('');
        searchRef.current?.focus();
    };

    return (
        <header className="top-nav">
            <div className="nav-left">
                <button
                    type="button"
                    className="nav-icon-btn menu-toggle"
                    id="menu-toggle"
                    aria-label="Open lesson menu"
                    aria-expanded={drawerOpen}
                    aria-controls="lesson-drawer"
                    onClick={onOpenDrawer}
                >
                    <LessonIcon name="menu" size={20} />
                </button>
                <div className="logo">
                    <span className="logo-icon" aria-hidden="true">
                        {'</>'}
                    </span>
                    <span className="logo-text">DevStack</span>
                </div>
                {/* Dead #learn link removed in PR3/T32: it collided with hash
                    routing (unknown hash -> default route) and pointed nowhere. */}
            </div>

            <div className="nav-center">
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
                        type="text"
                        name="lesson-search"
                        className="search-input"
                        placeholder="Search lessons, concepts…"
                        id="global-search"
                        aria-label="Search"
                        autoComplete="off"
                        spellCheck={false}
                        value={searchQuery}
                        onChange={e => onSearchChange(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === 'Escape') clearSearch();
                        }}
                    />
                    {searchQuery ? (
                        <button
                            type="button"
                            className="search-clear"
                            aria-label="Clear search"
                            onClick={clearSearch}
                        >
                            ×
                        </button>
                    ) : (
                        <span className="search-hint-wrap">
                            <button
                                type="button"
                                className="search-hint-btn"
                                id="search-palette-btn"
                                aria-label="Search lessons"
                                aria-keyshortcuts="Meta+K Control+K"
                                aria-haspopup="dialog"
                                aria-expanded={paletteOpen}
                                title="Search lessons (Ctrl/Cmd+K)"
                                onClick={onOpenPalette}
                            />
                            <span className="search-hint" aria-hidden="true">
                                ⌘ K
                            </span>
                        </span>
                    )}
                </div>
            </div>

            <div className="nav-right">
                <button
                    type="button"
                    className="nav-icon-btn mobile-search-btn"
                    id="mobile-search-btn"
                    aria-label="Search lessons"
                    aria-haspopup="dialog"
                    aria-expanded={paletteOpen}
                    onClick={onOpenPalette}
                >
                    <LessonIcon name="search" size={20} />
                </button>
                <div className="lang-dropdown-wrapper">
                    <label htmlFor="lang-select" className="lang-label">
                        Language:
                    </label>
                    <div className="lang-select-container">
                        <select
                            id="lang-select"
                            value={selectedLanguage}
                            onChange={e => onLanguageChange(e.target.value as LanguageId)}
                            className="lang-select"
                            aria-label="Select programming language"
                        >
                            {languages.map(lang => (
                                <option
                                    key={lang.id}
                                    value={lang.id}
                                    aria-current={selectedLanguage === lang.id ? 'true' : undefined}
                                >
                                    {lang.label}
                                </option>
                            ))}
                        </select>
                        <svg
                            className="select-chevron"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                        >
                            <polyline points="6 9 12 15 18 9" />
                        </svg>
                    </div>
                </div>
                <button
                    type="button"
                    className="theme-toggle"
                    id="theme-toggle"
                    onClick={onThemeToggle}
                    aria-label="Dark mode"
                    aria-pressed={theme === 'dark'}
                    title="Dark mode"
                >
                    <LessonIcon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
                </button>
            </div>
        </header>
    );
}

export default TopNav;

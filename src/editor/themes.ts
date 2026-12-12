import type { EditorView } from '@codemirror/view';

// PR5/T52: theme SPECS only — no runtime CodeMirror imports in this module
// (a static import here pulled all of CM into the initial bundle, proven
// by the ineffective-dynamic-import build warnings). CodeEditor builds
// EditorView.theme(spec) inside its lazy boundary. Specs resolve colors
// through the app's CSS custom properties so PR7 restyles CM by
// redefining :root values under [data-theme=dark] — no JS changes.

export type EditorThemeName = 'light' | 'dark';

type ThemeSpec = Parameters<typeof EditorView.theme>[0];

export const LIGHT_THEME_SPEC: ThemeSpec = {
    '&': {
        backgroundColor: 'var(--bg-color)',
        color: 'var(--text-main)',
        height: '100%',
    },
    '.cm-content': {
        caretColor: 'var(--primary)',
        fontFamily: 'var(--font-mono)',
        fontSize: '14px',
        padding: '12px 0',
    },
    '.cm-cursor': { borderLeftColor: 'var(--primary)' },
    '.cm-selectionBackground': { backgroundColor: 'var(--cm-selection, #bdd8fd)' },
    '&.cm-focused .cm-selectionBackground': { backgroundColor: 'var(--cm-selection, #bdd8fd)' },
    '.cm-activeLine': { backgroundColor: 'var(--cm-active-line, #f1f5f9)' },
    '.cm-gutters': {
        backgroundColor: 'var(--sidebar-bg)',
        color: 'var(--text-muted)',
        border: 'none',
    },
    '.cm-lineNumbers .cm-gutterElement': { padding: '0 10px 0 14px' },
};

export const DARK_THEME_SPEC: ThemeSpec = {
    '&': {
        backgroundColor: 'var(--cm-bg, #0f172a)',
        color: 'var(--cm-text, #e2e8f0)',
        height: '100%',
    },
    '.cm-content': { caretColor: 'var(--primary)' },
    '.cm-cursor': { borderLeftColor: 'var(--primary)' },
    '.cm-selectionBackground': { backgroundColor: 'var(--cm-selection, #1e3a5f)' },
    '&.cm-focused .cm-selectionBackground': { backgroundColor: 'var(--cm-selection, #1e3a5f)' },
    '.cm-activeLine': { backgroundColor: 'var(--cm-active-line, #1e293b)' },
    '.cm-gutters': {
        backgroundColor: 'var(--cm-gutter-bg, #0f172a)',
        color: 'var(--text-muted)',
        border: 'none',
    },
};

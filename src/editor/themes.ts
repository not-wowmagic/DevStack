import { EditorView } from '@codemirror/view';

type ThemeSpec = Parameters<typeof EditorView.theme>[0];
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';

// PR5/T52: CM themes resolve through the app's CSS custom properties so
// PR7 restyles the editor by redefining :root values under
// [data-theme=dark] — no JS changes. The dark spec is defined now (same
// var names + dark variants); light is the only shipped visual until PR7.

export type EditorThemeName = 'light' | 'dark';

const lightSpec: ThemeSpec = {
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

const darkSpec: ThemeSpec = {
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

const darkHighlight = HighlightStyle.define([
    { tag: t.keyword, color: '#c792ea' },
    { tag: t.comment, color: '#7c8a9e', fontStyle: 'italic' },
    { tag: t.string, color: '#9ccc65' },
    { tag: t.number, color: '#f78c6c' },
    { tag: t.typeName, color: '#ffcb6b' },
    { tag: t.propertyName, color: '#82aaff' },
    { tag: t.function(t.variableName), color: '#82aaff' },
    { tag: t.variableName, color: '#d6deeb' },
    { tag: t.operator, color: '#89ddff' },
    { tag: t.punctuation, color: '#d6deeb' },
]);

/** Theme extension for the given name (PR7 supplies vars for dark). */
export function editorTheme(name: EditorThemeName) {
    return name === 'dark'
        ? [EditorView.theme(darkSpec, { dark: true }), syntaxHighlighting(darkHighlight)]
        : EditorView.theme(lightSpec, { dark: false });
}

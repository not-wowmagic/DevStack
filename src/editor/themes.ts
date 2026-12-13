import type { EditorView } from '@codemirror/view';

// PR7/T72: CodeMirror chrome and syntax read the app's tokens, so a theme
// switch restyles the editor through themes.css without a reload. Only the
// dark/light `dark` flag differs between the two specs.
// No raw colour values live here: every value is a var(--cm-*) token.

export type EditorThemeName = 'light' | 'dark';

type ThemeSpec = Parameters<typeof EditorView.theme>[0];

export const EDITOR_THEME_SPEC: ThemeSpec = {
    '&': {
        backgroundColor: 'var(--cm-bg)',
        color: 'var(--cm-text)',
        height: '100%',
    },
    '.cm-content': {
        caretColor: 'var(--color-primary)',
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--cm-font-size)',
        padding: '12px 0',
    },
    '.cm-cursor': { borderLeftColor: 'var(--color-primary)' },
    '.cm-selectionBackground': { backgroundColor: 'var(--cm-selection)' },
    '&.cm-focused .cm-selectionBackground': { backgroundColor: 'var(--cm-selection)' },
    '.cm-activeLine': { backgroundColor: 'var(--cm-active-line)' },
    '.cm-gutters': {
        backgroundColor: 'var(--cm-gutter-bg)',
        color: 'var(--cm-gutter-text)',
        border: 'none',
    },
    '.cm-lineNumbers .cm-gutterElement': { padding: '0 10px 0 14px' },
    '.cm-panels': {
        backgroundColor: 'var(--color-surface)',
        color: 'var(--color-text)',
    },
};

/** Syntax colours resolve per theme through the --cm-* tokens. */
export const SYNTAX_COLORS = {
    keyword: 'var(--cm-keyword)',
    comment: 'var(--cm-comment)',
    string: 'var(--cm-string)',
    number: 'var(--cm-number)',
    typeName: 'var(--cm-type)',
    propertyName: 'var(--cm-property)',
    function: 'var(--cm-function)',
    variableName: 'var(--cm-variable)',
    operator: 'var(--cm-operator)',
    punctuation: 'var(--cm-punctuation)',
} as const;

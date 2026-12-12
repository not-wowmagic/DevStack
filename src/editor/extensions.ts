import type { Extension } from '@codemirror/state';
import type { LanguageId } from '@/data/schema';

// PR5/T51: per-language CodeMirror loaders. Each dynamic import is its own
// lazy chunk (measured in the T49 spike ADR); TS reuses lang-javascript
// with typescript:true. Java highlighting serves the readonly track.

export type LanguageLoader = () => Promise<Extension>;

export const languageLoaders: Record<LanguageId, LanguageLoader> = {
    javascript: async () => (await import('@codemirror/lang-javascript')).javascript(),
    typescript: async () =>
        (await import('@codemirror/lang-javascript')).javascript({ typescript: true }),
    python: async () => (await import('@codemirror/lang-python')).python(),
    css: async () => (await import('@codemirror/lang-css')).css(),
    java: async () => (await import('@codemirror/lang-java')).java(),
};

// Domain schema for the curriculum (PR2/T18, domain-modeling vocabulary in
// docs/DECISIONS.md). One Track per Language; a Lesson is the unit of
// progression (Sidebar item, LessonPanel view, CodeSandbox starter).

export type LanguageId = 'javascript' | 'python' | 'typescript' | 'java' | 'css';

/** How a track's code behaves in the sandbox (PR4 honest execution). */
export type RunMode = 'run' | 'preview' | 'readonly';

export interface LanguageMeta {
    id: LanguageId;
    label: string;
    editorLang: string;
    mode: RunMode;
}

export interface SyntaxRow {
    syntax: string;
    description: string;
}

// Placeholder for the PR4 runner's machine-checked expectations.
// TODO(PR4/PR10): tighten into a discriminated union once the runner
// semantics exist; do not invent fake check rules against it now.
export interface CheckSpec {
    kind: string;
    expected?: string;
}

export interface LessonContent {
    heading: string;
    intro: string;
    concept: string;
    task: string;
    steps: string[];
    example: string;
    starterCode: string;
    syntaxTable: SyntaxRow[];
    checks?: CheckSpec[];
}

export type IconName =
    | 'sun'
    | 'moon'
    | 'book'
    | 'box'
    | 'gear'
    | 'list'
    | 'folder'
    | 'refresh'
    | 'building'
    | 'ruler'
    | 'palette'
    | 'trophy'
    | 'menu'
    | 'search'
    | 'close';

export interface Lesson {
    id: string;
    title: string;
    icon: IconName;
    /** Preview-mode tracks only (CSS): HTML rendered around the user's CSS. */
    previewHtml?: string;
    content: LessonContent;
}

export interface LanguageTrack {
    lessons: Lesson[];
}

export type Curriculum = Record<LanguageId, LanguageTrack>;

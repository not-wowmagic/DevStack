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

/** PR10/T94: an honest stdout check run through the PR4 runner. */
export interface CheckSpec {
    /** Lines fed to input()/stdin, in call order. */
    stdin?: string[];
    /** Exactly one of equals/contains is set (validator enforces). */
    expectStdoutEquals?: string;
    expectStdoutContains?: string[];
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
    /** Run-mode lessons only: real stdout check (PR10). */
    check?: CheckSpec;
    /** Two progressive hints, run-mode only. */
    hints?: [string, string];
    /** Runnable reference solution, run-mode only. */
    solution?: string;
    /** Read-only tracks only: expected outcome revealed on demand. */
    answer?: string;
}

export interface LanguageTrack {
    lessons: Lesson[];
}

export type Curriculum = Record<LanguageId, LanguageTrack>;

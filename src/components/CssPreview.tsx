export interface CssPreviewProps {
    /** Lesson HTML the user's CSS styles (preview-mode tracks only). */
    previewHtml: string;
    /** Current editor CSS, injected in a <style> element. */
    css: string;
}

/**
 * CssPreview – sandboxed live preview for CSS lessons (PR4/T45).
 * Empty sandbox attribute: no scripts, no same-origin access.
 */
export function CssPreview({ previewHtml, css }: CssPreviewProps) {
    const srcDoc = `<!doctype html><html><head><style>${css}</style></head><body>${previewHtml}</body></html>`;
    return <iframe title="Lesson preview" className="css-preview" sandbox="" srcDoc={srcDoc} />;
}

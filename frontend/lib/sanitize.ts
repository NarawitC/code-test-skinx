import DOMPurify from "isomorphic-dompurify";

/**
 * Strip all HTML and return plain text. Used for post-card excerpts.
 * Backed by DOMPurify with no allowed tags/attrs, so this also handles
 * malformed markup, comments, scripts, and entity decoding correctly.
 */
export function htmlToText(html: string): string {
  const text = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Sanitize untrusted HTML for safe rendering via
 * `dangerouslySetInnerHTML`. Reserved for the future post-detail page;
 * not used by the list view.
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html);
}

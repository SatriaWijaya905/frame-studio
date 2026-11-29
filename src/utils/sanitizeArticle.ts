import sanitizeHtml from "sanitize-html";

export interface SanitizeArticleOptions {
  allowedTags?: string[];
}

const DEFAULT_ALLOWED_TAGS = [
  "h2",
  "h3",
  "h4",
  "p",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "br",
  "hr",
  "span",
  "code",
  "pre",
];

/**
 * Sanitizes article HTML content for safe rendering via dangerouslySetInnerHTML.
 * Ensures heading, paragraph, list, quote, and link elements are preserved while
 * stripping dangerous tags (script, iframe, etc.), inline event handlers, and unsafe URL schemes.
 */
export function sanitizeArticleContent(
  content?: string | null,
  options?: SanitizeArticleOptions
): string {
  if (!content) return "";

  const trimmed = content.trim();
  if (!trimmed) return "";

  // Fallback: If content has no HTML tags, convert newlines to paragraph structure
  const hasHtmlTags = /<[a-z][\s\S]*>/i.test(trimmed);
  let rawHtml = trimmed;

  if (!hasHtmlTags) {
    rawHtml = trimmed
      .split(/\n{2,}/)
      .map((p) => `<p>${p.trim().replace(/\n/g, "<br />")}</p>`)
      .join("");
  }

  return sanitizeHtml(rawHtml, {
    allowedTags: options?.allowedTags ?? DEFAULT_ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel", "title"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    exclusiveFilter: (frame) => {
      // Discard empty or href-less links (e.g. after javascript: scheme is stripped)
      return frame.tag === "a" && !frame.attribs.href;
    },
    transformTags: {
      a: (tagName, attribs) => {
        const isExternal =
          Boolean(attribs.href) &&
          !attribs.href.startsWith("/") &&
          !attribs.href.startsWith("#");

        return {
          tagName: "a",
          attribs: {
            ...attribs,
            ...(isExternal
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {}),
          },
        };
      },
    },
  });
}

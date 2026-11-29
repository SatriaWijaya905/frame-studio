import { test } from 'node:test';
import assert from 'node:assert/strict';
import sanitizeHtml from 'sanitize-html';

// Mirror of sanitizeArticleContent logic to test in node
function sanitizeArticleContent(content, options) {
  if (!content) return "";

  const trimmed = content.trim();
  if (!trimmed) return "";

  const hasHtmlTags = /<[a-z][\s\S]*>/i.test(trimmed);
  let rawHtml = trimmed;

  if (!hasHtmlTags) {
    rawHtml = trimmed
      .split(/\n{2,}/)
      .map((p) => `<p>${p.trim().replace(/\n/g, "<br />")}</p>`)
      .join("");
  }

  const defaultTags = [
    "h2", "h3", "h4", "p", "strong", "b", "em", "i", "u",
    "ul", "ol", "li", "blockquote", "a", "br", "hr", "span", "code", "pre"
  ];

  return sanitizeHtml(rawHtml, {
    allowedTags: options?.allowedTags ?? defaultTags,
    allowedAttributes: {
      a: ["href", "target", "rel", "title"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    exclusiveFilter: (frame) => {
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

test('preserves allowed HTML tags: h2, h3, p, strong, em, ul, ol, li, blockquote, a', () => {
  const html = `
    <h2>Judul Sub-Bab H2</h2>
    <p>Paragraf dengan <strong>tebal</strong> dan <em>miring</em>.</p>
    <h3>Sub-Judul H3</h3>
    <ul><li>Poin 1</li><li>Poin 2</li></ul>
    <ol><li>Langkah 1</li><li>Langkah 2</li></ol>
    <blockquote>Kutipan inspiratif dari fotografer.</blockquote>
    <a href="https://framestudio.id">Kunjungi Website</a>
  `;
  const sanitized = sanitizeArticleContent(html);

  assert.ok(sanitized.includes('<h2>Judul Sub-Bab H2</h2>'));
  assert.ok(sanitized.includes('<h3>Sub-Judul H3</h3>'));
  assert.ok(sanitized.includes('<strong>tebal</strong>'));
  assert.ok(sanitized.includes('<em>miring</em>'));
  assert.ok(sanitized.includes('<ul><li>Poin 1</li><li>Poin 2</li></ul>'));
  assert.ok(sanitized.includes('<ol><li>Langkah 1</li><li>Langkah 2</li></ol>'));
  assert.ok(sanitized.includes('<blockquote>Kutipan inspiratif dari fotografer.</blockquote>'));
  assert.ok(sanitized.includes('<a href="https://framestudio.id" target="_blank" rel="noopener noreferrer">Kunjungi Website</a>'));
});

test('blocks XSS vectors: scripts, event handlers, and javascript: links', () => {
  const dirty = `
    <h2>Aman</h2>
    <script>alert("hacked")</script>
    <img src="x" onerror="alert(1)" />
    <iframe src="https://evil.com"></iframe>
    <a href="javascript:alert('xss')">Klik Saya</a>
    <p onclick="alert('click')">Paragraf klik</p>
  `;
  const clean = sanitizeArticleContent(dirty);

  assert.ok(!clean.includes('<script>'));
  assert.ok(!clean.includes('alert'));
  assert.ok(!clean.includes('<img'));
  assert.ok(!clean.includes('<iframe'));
  assert.ok(!clean.includes('javascript:'));
  assert.ok(!clean.includes('onclick'));
  assert.ok(clean.includes('<h2>Aman</h2>'));
  assert.ok(clean.includes('<p>Paragraf klik</p>'));
});

test('converts plain text without HTML to paragraphs with proper line breaks', () => {
  const plainText = `Paragraf pertama disini.

Paragraf kedua disini dengan
baris baru.`;
  const formatted = sanitizeArticleContent(plainText);

  assert.equal(
    formatted,
    '<p>Paragraf pertama disini.</p><p>Paragraf kedua disini dengan<br />baris baru.</p>'
  );
});

test('handles empty or null content safely', () => {
  assert.equal(sanitizeArticleContent(null), '');
  assert.equal(sanitizeArticleContent(undefined), '');
  assert.equal(sanitizeArticleContent('   '), '');
});

// Mirrored by backend/src/profile/docx-export/markdown-lite.ts (targets
// structured segments/blocks for real Word runs instead of an HTML string)
// — a syntax change here needs the same change made there, since nothing
// else keeps the two in sync.
const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

// Only these schemes (or a scheme-less/relative URL) render as a clickable
// link — blocks javascript: and other script-executing schemes from a
// pasted or AI-suggested link surviving into dangerouslySetInnerHTML.
const isSafeUrl = (url: string): boolean =>
  /^(https?:|mailto:|tel:|\/|#)/i.test(url);

const applyInlineFormatting = (text: string): string =>
  text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\+\+(.+?)\+\+/g, "<u>$1</u>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // The URL group allows one level of nested parens (`\([^()]*\)`) so
    // real-world URLs like a Wikipedia "(programming_language)" segment
    // don't get truncated at the first closing paren, while still stopping
    // at the boundary between two separate links on the same line.
    .replace(
      /\[(.+?)\]\(((?:[^()]|\([^()]*\))+)\)/g,
      (match, label: string, url: string) =>
        isSafeUrl(url) ? `<a href="${url}">${label}</a>` : label,
    );

// A line ending in a lone backslash is a soft break: it continues into the
// next physical line as the same paragraph/bullet (joined by a real "\n")
// instead of ending the block there. Operates on raw physical lines, before
// bullet-prefix detection, so a soft-break-joined block's own leading "- "
// (from its first physical line only) still decides whether it's a bullet.
const mergeSoftBreaks = (rawLines: string[]): string[] => {
  const merged: string[] = [];
  let current: string[] = [];

  for (const rawLine of rawLines) {
    if (rawLine.endsWith("\\")) {
      current.push(rawLine.slice(0, -1));
      continue;
    }
    current.push(rawLine);
    merged.push(current.join("\n"));
    current = [];
  }
  if (current.length > 0) merged.push(current.join("\n"));

  return merged;
};

// Renders a block's content (a paragraph's line, or one bullet's text) —
// soft-break sub-lines (joined by "\n") render as a real line break within
// the same element, not a new <p>/<li>. Each sub-line is inline-formatted
// on its own so a marker left unclosed in one can't bleed into the next.
const renderBlockContent = (line: string): string =>
  line.split("\n").map(applyInlineFormatting).join("<br>");

export const renderMarkdownLite = (text: string): string => {
  const lines = mergeSoftBreaks(escapeHtml(text).split("\n"));
  const html: string[] = [];
  let bulletBuffer: string[] = [];

  const flushBullets = () => {
    if (bulletBuffer.length === 0) return;
    const items = bulletBuffer
      .map((item) => `<li>${renderBlockContent(item)}</li>`)
      .join("");
    html.push(`<ul>${items}</ul>`);
    bulletBuffer = [];
  };

  for (const line of lines) {
    if (line.startsWith("- ")) {
      bulletBuffer.push(line.slice(2));
      continue;
    }

    flushBullets();
    if (line.length > 0) {
      html.push(`<p>${renderBlockContent(line)}</p>`);
    }
  }
  flushBullets();

  return html.join("");
};

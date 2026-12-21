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
// next physical line (joined by a real "\n") instead of ending the block
// there. A single newline already does that now (see renderMarkdownLite), so
// the marker is redundant — still parsed so content written with it keeps
// rendering as a line break, not a literal backslash. One difference
// remains: "\" before a blank line pulls that blank line into the block as
// an empty line, where a plain blank line would end it. Operates on raw
// physical lines, before bullet-prefix detection, so a soft-break-joined
// block's own leading "- " (from its first physical line only) still
// decides whether it's a bullet.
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

// Renders a block's content (a paragraph's or one bullet's text) — its
// lines (joined by "\n") render as real line breaks within the same
// element, not a new <p>/<li>. Each line is inline-formatted on its own so
// a marker left unclosed in one can't bleed into the next.
const renderBlockContent = (line: string): string =>
  line.split("\n").map(applyInlineFormatting).join("<br>");

// A single newline continues the current block (paragraph or bullet) on a
// new visual line; only a blank line ("double enter") ends it — the same
// rule as standard Markdown. A "- " line still always starts a new bullet,
// ending a paragraph in progress without needing a blank line first.
export const renderMarkdownLite = (text: string): string => {
  const lines = mergeSoftBreaks(escapeHtml(text).split("\n"));
  const html: string[] = [];
  let bulletBuffer: string[] = [];
  let paragraphLines: string[] = [];

  const flushBullets = () => {
    if (bulletBuffer.length === 0) return;
    const items = bulletBuffer
      .map((item) => `<li>${renderBlockContent(item)}</li>`)
      .join("");
    html.push(`<ul>${items}</ul>`);
    bulletBuffer = [];
  };

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    html.push(`<p>${renderBlockContent(paragraphLines.join("\n"))}</p>`);
    paragraphLines = [];
  };

  for (const line of lines) {
    if (line.startsWith("- ")) {
      flushParagraph();
      bulletBuffer.push(line.slice(2));
      continue;
    }

    if (line.trim().length === 0) {
      flushBullets();
      flushParagraph();
      continue;
    }

    if (bulletBuffer.length > 0) {
      const lastIndex = bulletBuffer.length - 1;
      bulletBuffer[lastIndex] = `${bulletBuffer[lastIndex]}\n${line}`;
      continue;
    }

    paragraphLines.push(line);
  }
  flushBullets();
  flushParagraph();

  return html.join("");
};

// Ported from the Python docx-service sidecar's markdown_lite.py (see
// ADR-0010). Mirrors src/components/subscribed/profile/markdown-lite.ts —
// but targets structured segments/blocks for real Word runs instead of an
// HTML string. A syntax change here needs the same change made there.

export interface InlineSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  url?: string;
}

export interface TextBlock {
  kind: "paragraph" | "bullet_list";
  // One entry per paragraph (always length 1) or per bullet (one per
  // bullet). An entry can itself contain embedded "\n"s — consecutive lines
  // of the same paragraph/bullet (see parseBlocks) — which the renderer
  // turns into literal line breaks within it, not new paragraphs.
  lines: string[];
}

// Alternation order matters: at a given position, the regex engine tries
// each branch left to right and uses the first that matches. A lone "*" only
// reaches the italic branch once the "**" bold branch has already failed to
// match there, which is what correctly disambiguates "**bold**" from
// "*italic*" without extra bookkeeping.
const INLINE_PATTERN =
  /\[(?<linkText>.+?)\]\((?<linkUrl>(?:[^()]|\([^()]*\))+)\)|\*\*(?<bold>.+?)\*\*|\+\+(?<underline>.+?)\+\+|\*(?<italic>.+?)\*/g;

// Only these schemes (or a relative/hash URL) become a real hyperlink in the
// exported document — mirrors the frontend renderer's isSafeUrl.
const SAFE_URL_SCHEMES = /^(https?:|mailto:|tel:|\/|#)/i;

export const isSafeUrl = (url: string): boolean => SAFE_URL_SCHEMES.test(url);

export const parseInline = (line: string): InlineSegment[] => {
  // Recurses so a marker nested inside another (e.g. a link inside
  // "**...**", which the toolbar's wrap-entire-selection behavior can
  // produce) is still recognized, not treated as inert literal text.
  const applyOuterFormat = (
    text: string,
    format: { bold?: boolean; italic?: boolean; underline?: boolean },
  ): InlineSegment[] =>
    parseInline(text).map((inner) => {
      const segment: InlineSegment = { text: inner.text };
      if (inner.bold || format.bold) segment.bold = true;
      if (inner.italic || format.italic) segment.italic = true;
      if (inner.underline || format.underline) segment.underline = true;
      if (inner.url) segment.url = inner.url;
      return segment;
    });

  const segments: InlineSegment[] = [];
  let lastEnd = 0;

  for (const match of line.matchAll(INLINE_PATTERN)) {
    const start = match.index;
    const groups = match.groups as Record<string, string | undefined>;

    if (start > lastEnd) {
      segments.push({ text: line.slice(lastEnd, start) });
    }

    if (groups.linkText !== undefined) {
      const url = groups.linkUrl as string;
      segments.push(
        isSafeUrl(url)
          ? { text: groups.linkText, url }
          : { text: groups.linkText },
      );
    } else if (groups.bold !== undefined) {
      segments.push(...applyOuterFormat(groups.bold, { bold: true }));
    } else if (groups.underline !== undefined) {
      segments.push(...applyOuterFormat(groups.underline, { underline: true }));
    } else if (groups.italic !== undefined) {
      segments.push(...applyOuterFormat(groups.italic, { italic: true }));
    }

    lastEnd = start + match[0].length;
  }

  if (lastEnd < line.length || segments.length === 0) {
    segments.push({ text: line.slice(lastEnd) });
  }

  return segments;
};

// A line ending in a lone backslash is a soft break: it continues into the
// next physical line (joined by a real "\n") instead of ending the block
// there. A single newline already does that now (see parseBlocks), so the
// marker is redundant — still parsed so content written with it keeps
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

// A single newline continues the current block (paragraph or bullet) on a
// new visual line; only a blank line ("double enter") ends it — the same
// rule as standard Markdown. A "- " line still always starts a new bullet,
// ending a paragraph in progress without needing a blank line first.
export const parseBlocks = (text: string): TextBlock[] => {
  const blocks: TextBlock[] = [];
  let bulletBuffer: string[] = [];
  let paragraphLines: string[] = [];

  const flushBullets = () => {
    if (bulletBuffer.length === 0) return;
    blocks.push({ kind: "bullet_list", lines: bulletBuffer });
    bulletBuffer = [];
  };

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    blocks.push({ kind: "paragraph", lines: [paragraphLines.join("\n")] });
    paragraphLines = [];
  };

  for (const line of mergeSoftBreaks(text.split("\n"))) {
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

  return blocks;
};

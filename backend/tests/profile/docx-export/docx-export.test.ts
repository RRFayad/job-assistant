import type { ListSection, Profile, TextSection } from "@app/shared/schemas";
import { DOMParser } from "@xmldom/xmldom";
import type { Element } from "@xmldom/xmldom";
import JSZip from "jszip";
import { describe, expect, it } from "vitest";

import {
  buildExportFilename,
  buildResumeDocument,
} from "../../../src/profile/docx-export/docx-export";

// A small solid-color PNG (400x300), inlined rather than read from a fixture
// file — avoids path resolution relative to a cwd that differs between test
// runs and the real server (see profile.controller.ts's DEV_SEED_PATH note).
const TEST_PICTURE_BASE64 =
  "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";

const testPictureDataUrl = `data:image/png;base64,${TEST_PICTURE_BASE64}`;

const textOf = (el: Element) =>
  Array.from(el.getElementsByTagName("w:t"))
    .map((t) => t.textContent)
    .join("");

// Every top-level body paragraph in a generated document, for tests that
// need to inspect a specific one's structure (runs, properties) directly
// rather than just checking the whole document's text contains something.
const bodyParagraphsOf = async (buffer: Buffer): Promise<Element[]> => {
  const zip = await JSZip.loadAsync(buffer);
  const documentXml = await zip.file("word/document.xml")!.async("string");
  const doc = new DOMParser().parseFromString(documentXml, "text/xml");
  const body = doc.getElementsByTagName("w:body")[0];
  return Array.from(body.childNodes)
    .filter((n): n is Element => n.nodeType === 1)
    .filter((n) => n.tagName === "w:p");
};

const fullProfile: Profile = {
  id: "1",
  name: "Draft A",
  header: {
    fullName: "Jane Doe",
    careerTitle: "Senior Frontend Engineer",
    email: "jane@example.com",
    phone: "+1 555-0100",
    location: "Remote",
    links: [
      { id: "l1", label: "LinkedIn", url: "https://linkedin.com/in/janedoe" },
      { id: "l2", label: "Bad Link", url: "javascript:alert(1)" },
    ],
    primaryColor: "#059669",
    secondaryColor: "#d97706",
    picture: testPictureDataUrl,
    pictureAdjustment: { zoom: 1, offsetX: 0, offsetY: 0 },
  },
  sections: [
    {
      id: "s1",
      type: "text",
      title: "Summary",
      forcePageBreak: false,
      body: "A **great** engineer with *strong* ++focus++.\n- Leads teams\n- [Ships fast](https://example.com)",
    },
    {
      id: "s2",
      type: "entries",
      title: "Experience",
      entries: [
        {
          id: "e1",
          heading: "Staff Engineer, Acme",
          dates: "2022 - Present",
          body: "Owned the platform roadmap.",
          forcePageBreak: false,
        },
      ],
    },
    {
      id: "s3",
      type: "list",
      title: "Projects",
      forcePageBreak: false,
      items: ["Built a thing", "Shipped another thing"],
      layout: "vertical",
    },
    {
      id: "s4",
      type: "tags",
      title: "Skills",
      forcePageBreak: false,
      categories: [{ id: "c1", label: "Languages", items: ["TS", "Python"] }],
    },
    {
      id: "s5",
      type: "pairs",
      title: "Education",
      forcePageBreak: false,
      pairs: [{ id: "p1", left: "BSc CS", right: "2018" }],
      layout: "vertical",
    },
  ],
};

describe("buildResumeDocument", () => {
  it("produces a valid .docx with the Profile's content and no template editor metadata", async () => {
    const buffer = await buildResumeDocument(fullProfile);
    expect(buffer.length).toBeGreaterThan(0);

    const zip = await JSZip.loadAsync(buffer);
    const documentXml = await zip.file("word/document.xml")!.async("string");
    const relsXml = await zip
      .file("word/_rels/document.xml.rels")!
      .async("string");

    // Refilled content made it in.
    for (const text of [
      "Jane Doe",
      "Senior Frontend Engineer",
      "jane@example.com",
      "Remote",
      "Summary",
      "great",
      "strong",
      "focus",
      "Leads teams",
      "Ships fast",
      "Staff Engineer, Acme",
      "2022 - Present",
      "Owned the platform roadmap.",
      "Built a thing",
      "Languages:",
      "TS, Python",
      "BSc CS: 2018",
    ]) {
      expect(documentXml).toContain(text);
    }

    // The unsafe link's label survived as plain text, not a hyperlink.
    expect(documentXml).not.toContain("javascript:alert");

    // Template editor metadata is gone from every cloned snippet.
    expect(documentXml).not.toContain("w:divId");
    expect(documentXml).not.toContain("commentRangeStart");
    expect(documentXml).not.toContain("commentReference");

    // The template's own sample hyperlink/comments relationships are gone,
    // replaced by freshly added ones for this Profile's real links.
    expect(relsXml).not.toContain("yourusername");
    expect(relsXml).not.toContain("comments.xml");
    expect(relsXml).toContain("linkedin.com/in/janedoe");

    // A new image part was embedded for the header picture.
    expect(zip.file("word/media/image1.png")).toBeTruthy();
  });

  it("omits the picture column entirely when no picture is set", async () => {
    const profile: Profile = {
      ...fullProfile,
      header: { ...fullProfile.header, picture: null },
    };
    const buffer = await buildResumeDocument(profile);

    const zip = await JSZip.loadAsync(buffer);
    const relsXml = await zip
      .file("word/_rels/document.xml.rels")!
      .async("string");

    // No new image relationship was added, and the template's own sample
    // one was dropped — word/media/image1.png may still physically exist in
    // the zip (nothing deletes parts, only relationships — see
    // dropOrphanedRelationships), but nothing in the document references it.
    expect(relsXml).not.toContain("relationships/image");
  });

  it("renders a horizontal List section's items on one line", async () => {
    const profile: Profile = {
      ...fullProfile,
      sections: [
        {
          id: "s1",
          type: "list",
          title: "Languages",
          forcePageBreak: false,
          items: [
            "English: **Fluent**",
            "Portuguese: Native",
            "Spanish: Basic",
          ],
          layout: "horizontal",
        },
      ],
    };
    const buffer = await buildResumeDocument(profile);
    const paragraphs = await bodyParagraphsOf(buffer);

    const listParagraphs = paragraphs.filter((p) =>
      textOf(p).includes("Fluent"),
    );
    // All three items landed in a single paragraph, not one bullet each.
    expect(listParagraphs).toHaveLength(1);
    expect(textOf(listParagraphs[0])).toBe(
      "English: Fluent • Portuguese: Native • Spanish: Basic",
    );

    // The bold marker on "Fluent" survived as a real run property, not as
    // literal "**" characters.
    const boldRun = Array.from(
      listParagraphs[0].getElementsByTagName("w:r"),
    ).find((r) => textOf(r) === "Fluent");
    expect(boldRun?.getElementsByTagName("w:b")).toHaveLength(1);
  });

  it("renders a horizontal Pairs section's pairs on one line", async () => {
    const profile: Profile = {
      ...fullProfile,
      sections: [
        {
          id: "s1",
          type: "pairs",
          title: "Languages",
          forcePageBreak: false,
          pairs: [
            { id: "p1", left: "English", right: "Fluent" },
            { id: "p2", left: "Portuguese", right: "Native" },
          ],
          layout: "horizontal",
        },
      ],
    };
    const buffer = await buildResumeDocument(profile);
    const paragraphs = await bodyParagraphsOf(buffer);

    const pairsParagraphs = paragraphs.filter((p) =>
      textOf(p).includes("Fluent"),
    );
    // Both pairs landed in a single paragraph, not one line each.
    expect(pairsParagraphs).toHaveLength(1);
    expect(textOf(pairsParagraphs[0])).toBe(
      "English: Fluent • Portuguese: Native",
    );
  });

  it("inserts a page break before a flagged section's heading only", async () => {
    const profile: Profile = {
      ...fullProfile,
      sections: [
        { ...(fullProfile.sections[0] as TextSection), forcePageBreak: false },
        { ...(fullProfile.sections[2] as ListSection), forcePageBreak: true },
      ],
    };
    const buffer = await buildResumeDocument(profile);
    const paragraphs = await bodyParagraphsOf(buffer);

    const findHeading = (title: string) =>
      paragraphs.find((p) => textOf(p) === title)!;

    const unflaggedHeading = findHeading(profile.sections[0]!.title);
    const flaggedHeading = findHeading(profile.sections[1]!.title);

    expect(
      unflaggedHeading.getElementsByTagName("w:pageBreakBefore"),
    ).toHaveLength(0);
    expect(
      flaggedHeading.getElementsByTagName("w:pageBreakBefore"),
    ).toHaveLength(1);
  });

  it("entries: a break on the first entry also moves the section heading", async () => {
    const profile: Profile = {
      ...fullProfile,
      sections: [
        {
          id: "s1",
          type: "entries",
          title: "Experience",
          entries: [
            {
              id: "e1",
              heading: "Staff Engineer, Acme",
              dates: "2022 - Present",
              body: "Owned the platform roadmap.",
              forcePageBreak: true,
            },
            {
              id: "e2",
              heading: "Engineer, Acme",
              dates: "2019 - 2022",
              body: "Shipped features.",
              forcePageBreak: false,
            },
          ],
        },
      ],
    };
    const buffer = await buildResumeDocument(profile);
    const paragraphs = await bodyParagraphsOf(buffer);

    const heading = paragraphs.find((p) => textOf(p) === "Experience")!;
    const firstEntry = paragraphs.find(
      (p) => textOf(p) === "Staff Engineer, Acme",
    )!;
    const secondEntry = paragraphs.find((p) => textOf(p) === "Engineer, Acme")!;

    expect(heading.getElementsByTagName("w:pageBreakBefore")).toHaveLength(1);
    // Not duplicated onto the entry itself — that would insert a second,
    // blank page before the same content.
    expect(firstEntry.getElementsByTagName("w:pageBreakBefore")).toHaveLength(
      0,
    );
    expect(secondEntry.getElementsByTagName("w:pageBreakBefore")).toHaveLength(
      0,
    );
  });

  it("entries: a break on a later entry moves only that entry, not the heading", async () => {
    const profile: Profile = {
      ...fullProfile,
      sections: [
        {
          id: "s1",
          type: "entries",
          title: "Experience",
          entries: [
            {
              id: "e1",
              heading: "Staff Engineer, Acme",
              dates: "2022 - Present",
              body: "Owned the platform roadmap.",
              forcePageBreak: false,
            },
            {
              id: "e2",
              heading: "Engineer, Acme",
              dates: "2019 - 2022",
              body: "Shipped features.",
              forcePageBreak: true,
            },
          ],
        },
      ],
    };
    const buffer = await buildResumeDocument(profile);
    const paragraphs = await bodyParagraphsOf(buffer);

    const heading = paragraphs.find((p) => textOf(p) === "Experience")!;
    const firstEntry = paragraphs.find(
      (p) => textOf(p) === "Staff Engineer, Acme",
    )!;
    const secondEntry = paragraphs.find((p) => textOf(p) === "Engineer, Acme")!;

    expect(heading.getElementsByTagName("w:pageBreakBefore")).toHaveLength(0);
    expect(firstEntry.getElementsByTagName("w:pageBreakBefore")).toHaveLength(
      0,
    );
    expect(secondEntry.getElementsByTagName("w:pageBreakBefore")).toHaveLength(
      1,
    );
  });

  it("stops Word from justifying lines that end in a manual line break", async () => {
    const buffer = await buildResumeDocument(fullProfile);
    const zip = await JSZip.loadAsync(buffer);
    const settingsXml = await zip.file("word/settings.xml")!.async("string");
    const settings = new DOMParser().parseFromString(settingsXml, "text/xml");

    const compat = settings.getElementsByTagName("w:compat")[0]!;
    const firstChild = Array.from(compat.childNodes).find(
      (n): n is Element => n.nodeType === 1,
    );
    // First, since boolean compat flags precede w:compatSetting in the schema.
    expect(firstChild?.tagName).toBe("w:doNotExpandShiftReturn");
  });

  it("renders a soft break as a literal line break within the same paragraph", async () => {
    const profile: Profile = {
      ...fullProfile,
      sections: [
        {
          id: "s1",
          type: "text",
          title: "Summary",
          forcePageBreak: false,
          body: "**Line one**\\\nLine two",
        },
      ],
    };
    const buffer = await buildResumeDocument(profile);
    const paragraphs = await bodyParagraphsOf(buffer);

    const summaryParagraphs = paragraphs.filter((p) =>
      textOf(p).includes("Line two"),
    );
    // Both lines landed in a single paragraph, not two separate ones.
    expect(summaryParagraphs).toHaveLength(1);
    expect(textOf(summaryParagraphs[0])).toBe("Line oneLine two");

    // A real w:br sits between the two lines' runs — not a second paragraph.
    const children = Array.from(summaryParagraphs[0].childNodes).filter(
      (n): n is Element => n.nodeType === 1,
    );
    const breakIndex = children.findIndex(
      (c) => c.tagName === "w:r" && c.getElementsByTagName("w:br").length > 0,
    );
    expect(breakIndex).toBeGreaterThan(-1);

    // The bold marker on "Line one" survived as a real run property.
    const boldRun = Array.from(
      summaryParagraphs[0].getElementsByTagName("w:r"),
    ).find((r) => textOf(r) === "Line one");
    expect(boldRun?.getElementsByTagName("w:b")).toHaveLength(1);
  });
});

describe("buildExportFilename", () => {
  it("builds a recruiter-friendly filename from the name and profile", () => {
    expect(buildExportFilename(fullProfile)).toBe("Jane-Doe_Draft-A_CV.docx");
  });

  it("falls back to a generic name when both parts are empty", () => {
    const profile: Profile = {
      ...fullProfile,
      name: "",
      header: { ...fullProfile.header, fullName: "" },
    };
    expect(buildExportFilename(profile)).toBe("resume.docx");
  });
});

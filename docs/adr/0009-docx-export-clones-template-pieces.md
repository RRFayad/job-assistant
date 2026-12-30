# .docx export clones pieces from the Resume Template's Word XML, not a fixed layout or from-scratch generation

## Context

- The exported resume must match `backend/templates/resume_template.docx`: fonts, colors, spacing, a colored header banner, a rule under each section title.
- It's a real, user-facing artifact, not throwaway output.
- Rejected: **filling the template directly** → its body is a fixed layout (fixed number of jobs, fixed section order); Profile sections vary in length and order.
- Rejected: **generating from scratch** (`Document()`, hand-picked `Pt()` / `RGBColor()`), tried first:
  - Output looked nothing like the template → no header banner, wrong heading size, dates inline instead of on their own line, default margins.
  - Every value was a guess, and several were wrong.

## Decision

- Deep-copy representative pieces from the template's Word XML: section heading, job title line, dates line, bullet, tags line, header banner.
- Refill them with the Profile's content and reassemble a new document.
- Formatting stays byte-identical to the template, never re-derived by hand.
- Variable, freely ordered sections still work → only small pieces are reused, not the whole structure.

## Consequences

- The Resume Template is a live formatting source:
  - Editing its fonts, colors or spacing changes every future export.
  - Each cloned piece has a Word comment saying what it's for → check the comment balloons in Word before changing the layout.
- Hidden template metadata can leak into exports:
  - Nearly every paragraph has a `w:divId` (from an HTML / web-paste origin) linking to a fixed-color border in `word/webSettings.xml` → stripped at clone time, or every export gets a duplicate border.
  - The template's own Word comments → their in-body anchors and `word/comments.xml` are stripped per clone, or editor notes ship in every Candidate's resume.
- Photos:
  - The frame's exact size lives in the template XML (`wp:extent`).
  - An uploaded photo is center-cropped to that aspect ratio before embedding; the frame size is never touched.
- An alternate header banner for Profiles with no photo lives on its own page in the same file:
  - Both banners share one `styles.xml` / `docDefaults`.
  - So they can't drift apart.

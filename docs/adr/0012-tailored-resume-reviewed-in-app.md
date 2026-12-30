# Tailored Resume is a frozen Profile copy, reviewed in the app first

**Supersedes:** [0004](./0004-track-changes-default-for-tailored-documents.md).

## Context

- ADR-0004 → AI-tailored documents delivered as Word files with Track Changes; review happened in Word.

## Decision

- Review moves into the app:
  - The AI's edits arrive as proposals → accept, reject, or rewrite, one by one.
  - Same pattern as the Profile's "Ask AI" (ADR-0006).
- The result exports clean → PDF by default, `.docx` on request.
- No Track Changes export → the in-app review replaces it.
- Data shape:
  - A copy of one Profile, frozen when tailoring starts, plus the accepted edits.
  - Belongs to its Job Opportunity.
  - Edited in place on its review page, not in the Profile editor.
  - Never flows back to the Profile → later Profile edits can't change a resume already sent.
  - Corrections to real facts go to the Profile or Candidate Facts instead.
- Stored as data, never as a file:
  - The PDF or `.docx` is generated on each export.
  - Each export also saves a snapshot of exactly what was downloaded → "what did I send them?" stays answerable, without locking the resume.

## Why

- Works without Word.
- Keeps the whole loop inside the product.
- Reuses the existing editor and export.

## Consequences

- The data shape is a working assumption → confirmed in the Tailored Resume sprint's prototype.

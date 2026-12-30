# AI suggestions require explicit human confirmation before changing stored data

**Scope (clarified for v1.0):** reading the Candidate's own resume into a **new** Profile is not a suggestion over existing data → Onboarding saves it straight away and asks the Candidate to check it ("Looks right"). Overwriting existing data still always needs acceptance.

## Context

- AI-assisted editing appears in more and more places:
  - Track Changes on tailored documents ([0004](./0004-track-changes-default-for-tailored-documents.md)).
  - A section-scoped "Ask AI" assistant in the Profile editor.
- Each could decide on its own whether to apply suggestions directly or ask first.

## Decision

- None apply directly.
- Whatever produces it, an AI suggestion is always a proposed change.
- The Candidate must explicitly accept it before it touches stored data.

## Consequences

- One standing product principle → AI assists; the Candidate controls what gets saved.
- Generalizes Track Changes (for documents) and Grounding ([0005](./0005-grounding-principle-fetched-sources-only.md), for facts).

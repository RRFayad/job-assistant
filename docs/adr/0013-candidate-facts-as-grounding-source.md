# Candidate Facts are a Grounding source alongside the Profile

**Amends:** [0005](./0005-grounding-principle-fetched-sources-only.md).

**Status:** amended by [0015](./0015-inferred-skills-flagged-hard-skills-left-out.md) → accepting an Inferred Skill or a left-out hard skill also creates a Candidate Fact.

## Context

- ADR-0005 limited claims about the Candidate to what the Profile says.
- But a resume leaves things out on purpose (e.g. Jira, not worth listing everywhere).
- So a tailored version could never add them, even when a job asks.

## Decision

- New: **Candidate Facts** → Candidate-level, Candidate-confirmed statements about skills or experience, shared by all Profiles.
- Tailoring may assert anything from the Profile in use or from Candidate Facts.
- Grounding still holds:
  - A Candidate Fact exists only once the Candidate wrote or accepted it (ADR-0006).
  - The AI may propose one (e.g. a soft skill), but never use an unaccepted one.
- Captured by hand, or via "I have this" on a missing Requirement → the moment the gap matters.

## Consequences

- Application-form answers (notice period, work authorization…) are not Candidate Facts yet → they come with the Chrome extension (ROADMAP.md).

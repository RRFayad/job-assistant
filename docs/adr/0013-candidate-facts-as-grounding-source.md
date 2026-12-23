# Candidate Facts are a Grounding source alongside the Profile

**Amends:** [0005](./0005-grounding-principle-fetched-sources-only.md).
**Status:** amended by [0015](./0015-inferred-skills-flagged-hard-skills-left-out.md) — accepting an Inferred Skill or a left-out hard skill also creates a Candidate Fact.

ADR-0005 limited claims about the Candidate to what the Profile says. But a resume deliberately leaves things out (e.g. Jira, which isn't worth listing everywhere), so a tailored version could never add them even when a job asks for them. We add Candidate Facts: Candidate-level, Candidate-confirmed statements about skills or experience, shared by all Profiles. Tailoring may now assert anything from the Profile in use or from Candidate Facts.

- Grounding still holds: a Candidate Fact exists only once the Candidate has written or accepted it (ADR-0006) — the AI may propose one (e.g. a soft skill) but never use an unaccepted one.
- Captured by hand or via "I have this" on a missing Requirement in a Match Assessment — the moment the gap matters.
- Application-form answers (notice period, work authorization, …) are deliberately not Candidate Facts yet; they arrive with the Chrome extension (ROADMAP.md).

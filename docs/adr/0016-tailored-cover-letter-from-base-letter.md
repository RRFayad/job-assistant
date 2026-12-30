# Tailored Cover Letter back in v1.0, filled from the Candidate's own Base Letter

**Supersedes in part:** [0008](./0008-cut-application-tracking-and-cover-letter-from-v1.md) → Cover Letter only; Application tracking stays cut.

## Context

- ADR-0008 cut Cover Letter: writing a good one from scratch (above all "why this company") needs its own conversational flow.
- v1.0's target Candidate already has a resume and a cover letter.
- Tailoring their own letter avoids the from-scratch problem.

## Decision

- **Base Letter** → the Candidate's own letter, with **Slots** marking what changes per job.
  - Tailoring fills only the Slots.
  - The rest stays word for word → keeps the Candidate's voice and Grounding.
- **Marking Slots:**
  - The Candidate wraps them in `[brackets]` before uploading, or marks them after.
  - No brackets → Slots suggested on upload, confirmed in Profiles.
  - Brackets are deterministic → less AI guessing.
- **Candidate-level, optional:**
  - Each Profile uses one or none; several may share one (common when only small parts change).
  - None → the Application holds just the Tailored Resume.
- **Same review as the resume** (ADR-0012) → Slot fills are suggestions to accept, edit or reject in place; export → PDF or `.docx`.
- **Application** → the Tailored Resume + Tailored Cover Letter for one job:
  - One page, a tab each.
  - Not a hiring stage.

## Consequences

- Deferred, both after a Candidate interview flow (GitHub #25, #27):
  - Writing a letter from scratch.
  - Improving the Base Letter.

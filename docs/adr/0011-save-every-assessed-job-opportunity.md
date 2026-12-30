# Save every assessed Job Opportunity, with a Job State but no hiring pipeline

**Status:**

- Amended by [0016](./0016-tailored-cover-letter-from-base-letter.md) → Resume ready → Ready to review (covers the whole Application); tailored jobs show in Applications.
- Preference suggestions from Pass Reasons → deferred past v1.0 (ROADMAP.md); Pass Reasons are still saved.

## Context

- Earlier docs kept exploratory Job Opportunities unsaved until the Candidate committed to applying (ADR-0002, later left open by ADR-0008).

## Decision

- Every Job Opportunity is saved as soon as it's assessed, in a plain list of jobs:
  - its fetched snapshot;
  - its Match Assessment;
  - its Tailored Resume, once one exists.
- Each saved job has a Job State → what the product has done with it:
  - To review → Tailoring → Resume ready → Exported, or Passed.
  - Tailoring runs in the background → the Jobs list shows the state while the Candidate moves on.
- Passing keeps the job (under Passed), with an optional Pass Reason.
- Repeated Pass Reasons → the AI proposes Preference changes for the Candidate to accept.

## Why

- Pasting a job already signals intent.
- In-app review of a Tailored Resume (ADR-0012) needs saved state.
- Re-assessing the same job would repeat AI cost.
- Discover's suggestions land in the same list, in To review.

## Consequences

- Not a return of Application tracking → no hiring stages, no Company entity, no follow-up dates. ADR-0008 still holds.

# AI-generated content may only assert facts from a fetched source

**Status:**

- Amended by [0013](./0013-candidate-facts-as-grounding-source.md) → Candidate Facts are a Grounding source alongside the Profile.
- Amended by [0015](./0015-inferred-skills-flagged-hard-skills-left-out.md) → Inferred Skills count, once the Candidate accepts them.

## Context

- The product's core value → trustworthy tailoring, nothing made up.

## Decision

- Every claim in a Tailored Resume or Tailored Cover Letter, about the Candidate or the Company, must trace to something actually fetched:
  - the Profile;
  - the Job Opportunity content;
  - a single Company lookup.
- Never invented.
- A product-wide rule, not a one-off prompting choice.

## Consequences

- v1 company research stays at basic firmographic lookups ([0003](./0003-v1-scope-exclusions.md)).
- Deeper personalization would push the AI to fill gaps with plausible-sounding fabrication.

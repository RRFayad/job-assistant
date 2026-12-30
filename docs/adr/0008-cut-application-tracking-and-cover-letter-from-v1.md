# Cut Application tracking and Cover Letter from v1.0 — resume tailoring only

**Supersedes:** [0002](./0002-lazy-persistence-until-application-confirmed.md) (its persistence trigger no longer applies).

**Status:** Cover Letter part superseded by [0016](./0016-tailored-cover-letter-from-base-letter.md) → back in v1.0, filled from the Candidate's own Base Letter. Application tracking stays cut.

## Context

v1.0 previously included:

- A CRM-style Application pipeline → Applied → Screening → Technical Interview(s) → Offer → Negotiation → outcome.
  - With a Company entity, salary range, follow-up dates.
- A Tailored Cover Letter next to the Tailored Resume.

## Decision

- Cut both, to keep v1.0 lean and fast to ship.
- The core value → a grounded, tailored resume for a specific job.
- Both cut pieces are separate features that can be built later; neither is a prerequisite.
- Cover Letter needs its own conversational flow → grounding "why this company" well is a real design problem.

## Consequences

- No Application → [ADR-0002](./0002-lazy-persistence-until-application-confirmed.md)'s trigger ("persist once an Application is confirmed") has nothing to fire on.
- `Company` has no reason to be stored in v1.0 → it only served Application tracking.
- Left open on purpose, for the Job Matching / Tailoring scoping pass:
  - What gets saved once a Candidate chooses to tailor.
  - Whether Company facts are looked up fresh or stored at all.

# Persist Job Opportunity and Company data only when an Application is confirmed

**Status:** superseded by [0008](./0008-cut-application-tracking-and-cover-letter-from-v1.md) → Application and Company no longer exist in v1.0, so the trigger doesn't apply. Kept for history.

## Context

- Candidates paste many job URLs while exploring fit; most are never pursued.

## Decision

- During exploratory matching → no Job Opportunity content saved, no Company record created or updated.
- Saved only once the Candidate confirms intent to apply.

## Consequences

- No data stored for jobs never pursued; exploratory matching stays light.
- Once an Application exists → its Job Opportunity snapshot and generated documents are fully traceable together.

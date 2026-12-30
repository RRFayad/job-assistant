# Collapse Baseline into Profile: up to three independent Profiles, no shared master layer

**Supersedes:** [0001](./0001-profile-baseline-two-layer-model.md).

## Context

- ADR-0001 → one shared Profile (master facts) + up to three Baselines (framings), to avoid duplicating facts.
- Building the real Profile editor showed that split never happened:
  - Everything built is one complete, resume-shaped entity: header, ordered sections, theme colors.
  - No separate "master facts" surface exists.

## Decision

- A Candidate has up to three **Profiles** (same cap as before).
- Each is independent and complete.
- Created from a blank Template, an uploaded resume, or by duplicating another Profile once.

## Consequences

- Duplicated Profiles don't stay in sync → updating one never updates the others.
- That brings back the duplication risk ADR-0001 tried to avoid.
- Accepted: the model is simpler and matches what was built.

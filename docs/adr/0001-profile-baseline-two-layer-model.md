# Single Profile with up to three Baseline angles, not a three-layer Career Track model

**Status:** superseded by [0007](./0007-collapse-baseline-into-profile.md) → building the real Profile editor showed the Profile/Baseline split was never realized. Kept for history.

## Context

- Candidates targeting adjacent roles (e.g. Frontend, Full-Stack, Full-Stack AI) don't have different careers.
- They have different framings of the same experience.

## Decision

- Rejected: Profile → Career Track → Baseline, each Career Track with its own identity and seniority range → unnecessary complexity.
- Chosen: one Profile (master facts) + up to three Baselines.
- Each Baseline → a resume + cover-letter angle built from that Profile.
- No separate Career Track entity.

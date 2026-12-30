# v1 excludes browser automation, deep company research, outreach mapping, and multi-resume merging

## Context

- Several adjacent features came up and were deferred, to keep v1 disciplined.
- Each is a large feature on its own.
- Writing the "no"s down stops them being silently assumed in or out later.

## Decision

v1 does **not** include:

- A Chrome extension or any automated form-filling.
- Company research beyond basic firmographic facts → mission, culture, recent news are out.
- People / contact mapping for outreach (e.g. Apollo, Snov.io).
- Merging several uploaded resumes into one Profile:
  - v1 parses one upload per Profile.
  - More Profiles → by duplicating an existing one, not by merging documents.

## Consequences

- The Chrome extension is a sequencing choice, not a permanent "no":
  - Planned post-v1 (now v1.1; Discover moved into v1.0).
  - Gets its own scoping pass → see [ROADMAP.md](../../ROADMAP.md).
- Application tracking and Cover Letter were also cut from v1.0 → [ADR-0008](./0008-cut-application-tracking-and-cover-letter-from-v1.md).

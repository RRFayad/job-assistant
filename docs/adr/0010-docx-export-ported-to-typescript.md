# `.docx` export ported from the Python sidecar (ADR-0009) to TypeScript, sidecar removed

## Context

- ADR-0009 assumed no Node library could replicate `python-docx`'s template-cloning approach. Wrong:
  - `jszip` → package I/O.
  - `@xmldom/xmldom` → namespace-literal DOM manipulation.
  - `sharp` → image crop / resize.
- Together they cover every primitive the export needs:
  - Deep-clone a paragraph or table.
  - Strip `w:divId` and comment anchors.
  - Rewrite run text and color.
  - Add a relationship + media part for an embedded photo.
  - Add an external relationship for a hyperlink.
- None needed python-docx's object model → only direct XML / zip work, which template cloning already relied on.

## Decision

- `backend/src/profile/docx-export/` is the port:
  - `ooxml.ts` → the python-docx replacement primitives.
  - `images.ts` → sharp crop / resize.
  - `markdown-lite.ts` → segment / block parser, ported from `markdown_lite.py`.
  - `docx-export.ts` → orchestration, mirrors `docx_export.py` 1:1.
- `docx-service/` (the FastAPI sidecar) is deleted.
- `backend/` generates `.docx` in-process; `exportProfileDocxHandler` no longer proxies over HTTP.
- Verified by:
  - Unit tests against the full Profile shape.
  - A generated file round-tripped through `python-docx` (before deletion) → structural parity, not just "it typechecks".

## Consequences

- Gone: a whole runtime (Python / `uv`), its env vars and auth header, the HTTP hop.
- Lost: ADR-0009's safety net of a mature library → now hand-rolled.
- Any future OOXML quirk (new picture layout, new relationship type) → a direct fix in `ooxml.ts`, not a `python-docx` call.

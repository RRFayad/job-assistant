# Tailored Resume is a frozen Profile copy, reviewed in the app first

**Supersedes:** [0004](./0004-track-changes-default-for-tailored-documents.md).

ADR-0004 delivered AI-tailored documents as Word files with Track Changes on, so the Candidate reviewed the AI's edits inside Word. We move review into the app instead: the AI's edits arrive as proposals the Candidate accepts, rejects, or rewrites one by one (the same pattern as the Profile's "Ask AI", ADR-0006), and the result exports clean: PDF by default, `.docx` on request. No Track Changes export — the in-app review replaces it.

- Why: works without Word, keeps the whole loop inside the product, and reuses the existing editor and export.
- Data shape: a Tailored Resume is a copy of one Profile, frozen when tailoring starts, plus the accepted edits. It belongs to its Job Opportunity, is edited in place on its review page (not in the Profile editor), and never flows back to the Profile — so later Profile edits can't change a resume already sent. Corrections to the Candidate's real facts go to the Profile or Candidate Facts instead.
- Stored as data, never as a file: the PDF or `.docx` is generated on each export. Each export also saves a snapshot of exactly what was downloaded, so "what did I send them?" stays answerable after later edits — without locking the resume.
- Status of the data shape: working assumption, to be confirmed in the Tailored Resume sprint's prototype.

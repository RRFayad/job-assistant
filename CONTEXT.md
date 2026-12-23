# Job Assistant

An AI application assistant that understands a Candidate's professional background, analyzes Job Opportunities against it, and produces grounded, tailored application materials.

This glossary covers v1.0. For the longer-term product direction, see [ROADMAP.md](./ROADMAP.md).

## Language

### Candidate & Profile

**Candidate**:
The job-seeker using the platform to search for and apply to roles. Distinct from `User`, the SaaS-level Clerk-synced auth identity owned by the Next.js layer.
_Avoid_: User (in domain context), applicant, job seeker

**Profile**:
One of up to three full resume/cover-letter entities a Candidate maintains — each with its own header, ordered sections, and theme colors — created by uploading a resume, starting from a blank Template, or duplicating an existing Profile as a starting point. Each carries its own Target Roles. Profiles are independent once created: editing one does not update the others. The single source of truth for Grounding claims about the Candidate for whichever Profile is in use.
_Avoid_: Baseline, career track, career goal, resume version, resume data, CV data

**Resume Template**:
The Word document defining the exported resume's visual design (fonts, colors, spacing, section styling) — not a scaffold each export is filled into directly. A Profile's variable-length, reorderable sections don't fit its fixed layout, so pieces (section heading, job title, bullet, header banner, ...) are cloned from its Word XML and reassembled per-Profile instead; an alternate header banner for Profiles with no photo lives on its own page within the same file (see ADR-0009). Each cloned piece carries a native Word comment explaining what it's used for — read those before changing the file's layout. Ships with the product; not user- or profession-specific in v1. Stored at `backend/templates/resume_template.docx`. A Cover Letter Template follows once Cover Letter itself is built (see ROADMAP.md — deferred past v1.0).
_Avoid_: format, layout, CV, fixed template, scaffold

**Target Roles**:
The job titles a Profile aims at (e.g. "Full-Stack AI Engineer, AI Engineer"). Discover searches for them, and the jobs it finds are assessed against that Profile.
_Avoid_: search, keywords, career track

**Preferences**:
Candidate-level (not Profile-level) job-search criteria used in matching: compensation range, location, and sponsorship requirement. Also filter Discover. Company size is shown on each Job Opportunity but isn't a Preference yet.
_Avoid_: filters, settings

**Candidate Fact**:
A true statement about the Candidate's skills or experience, confirmed by the Candidate, that need not appear on any Profile — e.g. "Jira: used daily for 3 years, left off on purpose". Candidate-level and shared by all Profiles; a Grounding source (see ADR-0013). Added by hand or via "I have this" on a missing Requirement; the AI may propose one (e.g. a soft skill), but it exists only once accepted.
_Avoid_: knowledge base, skill bank, extra info

### Job Matching & Tailoring

**Job Opportunity**:
A specific job posting, either added by the Candidate (its URL or, when the page can't be fetched, its description text) or suggested by Discover. Fetched once, with no recurring monitoring. Saved, with its Match Assessment, as soon as it's assessed, and carries a Job State (see ADR-0011).
_Avoid_: job posting, listing, job (ambiguous)

**Match Assessment**:
The AI's analysis of fit between a Job Opportunity and the Candidate's Preferences, Candidate Facts and a specific Profile: its Requirements, Dealbreakers, Match Score, Fit Level, and suggested Profile pick. Saved with its Job Opportunity.
_Avoid_: analysis (ambiguous alone)

**Discover**:
The daily search that finds Job Opportunities for each Profile's Target Roles and the Candidate's Preferences: a cheap filter first, then a full Match Assessment of the best ones (30 a day to start), which land in To review.
_Avoid_: feed, recommendations engine, auto-apply

**Job State**:
Where a Job Opportunity is in the product's own workflow: To review, Tailoring, Resume ready, Exported, or Passed. Describes what the product has done, never a hiring stage (see ADR-0008, ADR-0011).
_Avoid_: status, stage, application status

**Pass**:
The Candidate's decision not to pursue a Job Opportunity after its Match Assessment — the counterpart of tailoring. Moves it to Passed, optionally with a Pass Reason. Not deciding needs no action: the job stays in To review.
_Avoid_: decline, reject, dismiss, skip

**Pass Reason**:
An optional one-tap reason for a Pass (salary, location, missing skills, not interested). Saved with the job; a repeated pattern lets the AI propose a Preference change, applied only once the Candidate accepts it (ADR-0006).
_Avoid_: feedback, rejection reason

**Requirement**:
One thing a Job Opportunity asks for, extracted by the AI, marked required or nice-to-have, and judged matched, partial or missing against the Candidate.
_Avoid_: criterion, keyword

**Dealbreaker**:
A Preference the Job Opportunity violates outright (e.g. no sponsorship offered, wrong location). Caps the Match Score.
_Avoid_: red flag, blocker

**Match Score**:
A 0–100 number computed by code from a Match Assessment's Requirements and Dealbreakers — never generated by the AI (see ADR-0014). Used for sorting; not shown to the Candidate in v1.0.
_Avoid_: rating, percentage

**Fit Level**:
The Candidate-facing summary of a Match Score: Strong, Partial, or Weak.
_Avoid_: grade, match score (in UI)

### Artifacts

**Tailored Resume**:
A frozen copy of one Profile for one Job Opportunity, carrying the AI edits the Candidate accepted plus the Candidate's own edits. Reviewed and edited in place in the app, and exported as a PDF (or Word file); never flows back to its Profile (see ADR-0012). The only tailored artifact v1.0 produces — see ADR-0008 for what's deferred.
_Avoid_: adjusted resume, final resume

**Inferred Skill**:
A soft skill, method or common tool (e.g. Agile, Kanban, Word) that tailoring proposes without direct evidence in the Profile or Candidate Facts, flagged for the Candidate to check. Never exported until accepted; accepting it saves it as a Candidate Fact. Hard skills (languages, frameworks, platforms) are never inferred: a missing one is listed as left out, for the Candidate to add (see ADR-0015).
_Avoid_: assumed skill, guessed skill

**Grounding**:
The rule that any fact an AI-tailored document asserts must trace to a fetched source — the relevant Profile or the Candidate's Candidate Facts for claims about the Candidate, the Job Opportunity content for claims about the role. Never fabricated; an Inferred Skill counts only once the Candidate accepts it (see ADR-0005, ADR-0013, ADR-0015).
_Avoid_: hallucination-free, fact-checking

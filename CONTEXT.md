# Job Assistant

An AI application assistant:

- Understands a Candidate's professional background.
- Analyzes Job Opportunities against it.
- Produces grounded, tailored application materials.

This glossary covers v1.0. Longer-term direction → [ROADMAP.md](./ROADMAP.md).

## Language

### Candidate & Profile

**Candidate**

- The job-seeker using the platform to search for and apply to roles.
- Not `User` → that's the SaaS-level auth identity, synced from Clerk, owned by the Next.js layer.
- _Avoid_: User (in domain context), applicant, job seeker

**Profile**

- One of up to three full resumes a Candidate keeps: header, ordered sections, theme colors.
- Created by uploading a resume, starting blank, or duplicating another Profile.
- Has its own Target Roles; may use a Base Letter.
- Independent once created → editing one never updates the others.
- The single source of truth for Grounding claims about the Candidate (for the Profile in use).
- _Avoid_: Baseline, career track, career goal, resume version, resume data, CV data

**Resume Template**

- The Word file that defines the exported resume's look: fonts, colors, spacing, section styling.
- Not a form filled in directly: sections vary in length and order, so pieces (heading, job title, bullet, header banner…) are cloned from its XML and reassembled per Profile (ADR-0009).
- An alternate header banner for Profiles with no photo sits on its own page in the same file.
- Each cloned piece has a Word comment saying what it's for → read them before changing the layout.
- Ships with the product; not user- or profession-specific in v1.0.
- Stored at `backend/templates/resume_template.docx`.
- A sibling Cover Letter Template gives Tailored Cover Letters the same look (ADR-0016).
- _Avoid_: format, layout, CV, fixed template, scaffold

**Base Letter**

- The Candidate's own cover letter, with Slots marking what tailoring may change per job.
- Everything outside the Slots stays word for word (ADR-0016).
- Candidate-level → each Profile uses one or none; several Profiles may share one.
- _Avoid_: cover letter template (that's the visual design file), letter draft

**Slot**

- A marked part of a Base Letter that tailoring fills per Job Opportunity (e.g. why this company, which strengths to highlight).
- Holds the Candidate's default text → kept when a fill is rejected or not yet reviewed.
- Filled only from grounded sources.
- _Avoid_: variable, placeholder, dynamic part

**Target Roles**

- What a Profile aims at: job titles or keywords + seniority levels (e.g. "Frontend, AI Engineer" at Mid-level or Senior).
- Entered by the Candidate.
- Discover searches them plus common variations ("Frontend" → Frontend Engineer, Frontend Developer…).
- Jobs found are assessed against that Profile.
- A job's own seniority is still judged as a Requirement.
- _Avoid_: search, keywords, career track

**Preferences**

- Candidate-level (not per Profile) job-search criteria, used in matching and to filter Discover:
  - Compensation range.
  - Work setup and where → remote: employer countries or regions; hybrid or on-site: cities.
  - Work Authorization.
- Company size is shown on each job but isn't a Preference yet.
- _Avoid_: filters, settings

**Work Authorization**

- A Preference: one status per place in the Candidate's location lists:
  - **I can work here** → citizen or permit.
  - **Need sponsorship** → jobs that don't sponsor are Dealbreakers.
  - **Contractor only** → remote work from another country (e.g. a Brazilian invoicing a US company). Remote jobs only for people who live or are authorized there ("US only") are Dealbreakers.
- A posting that doesn't say → "unclear", never a Dealbreaker.
- _Avoid_: visa status, sponsorship flag, nationality

**Candidate Fact**

- A true statement about the Candidate's skills or experience, confirmed by them, that need not appear on any Profile (e.g. "Jira: used daily for 3 years, left off on purpose").
- Candidate-level, shared by all Profiles; a Grounding source (ADR-0013).
- Added by hand, or via "I have this" on a missing Requirement.
- A name (e.g. "Jira") + optional context ("used daily for 3 years") → without context, tailoring uses only the name.
- Also created by accepting an Inferred Skill during tailoring → never by the AI alone.
- _Avoid_: knowledge base, skill bank, extra info

### Job Matching & Tailoring

**Job Opportunity**

- A specific job posting.
- Added by the Candidate (its URL, or its description when the page can't be fetched), or suggested by Discover.
- Fetched once; never monitored again.
- Saved with its Match Assessment as soon as it's assessed; carries a Job State (ADR-0011).
- _Avoid_: job posting, listing, job (ambiguous)

**Match Assessment**

- The AI's analysis of fit between a Job Opportunity and the Candidate: Preferences, Candidate Facts, and one Profile.
- Contains: Requirements, Dealbreakers, Match Score, Fit Level, suggested Profile.
- Saved with its Job Opportunity.
- _Avoid_: analysis (ambiguous alone)

**Discover**

- The daily search for Job Opportunities matching each Profile's Target Roles and the Candidate's Preferences.
- Cheap filter first → full Match Assessment of the best ones (30 a day to start) → To review.
- _Avoid_: feed, recommendations engine, auto-apply

**Job State**

- Where a Job Opportunity is in the product's own workflow: To review, Tailoring, Ready to review, Exported, or Passed.
- Tailoring, Ready to review and Exported describe its whole Application (Exported → at least one document exported).
- Describes what the product has done, never a hiring stage (ADR-0008, ADR-0011).
- _Avoid_: status, stage, application status

**Pass**

- The Candidate's decision not to pursue a Job Opportunity after its Match Assessment; the counterpart of tailoring.
- Moves it to Passed, optionally with a Pass Reason.
- Not deciding needs no action → the job stays in To review.
- _Avoid_: decline, reject, dismiss, skip

**Pass Reason**

- An optional one-tap reason for a Pass: salary, location, missing skills, not interested.
- Saved with the job.
- Kept as data for now; suggesting Preference changes from repeated reasons → later (ROADMAP.md).
- _Avoid_: feedback, rejection reason

**Requirement**

- One thing a Job Opportunity asks for, extracted by the AI.
- Marked required or nice-to-have.
- Judged matched, partial or missing against the Candidate.
- _Avoid_: criterion, keyword

**Dealbreaker**

- A Preference the Job Opportunity breaks outright (e.g. "US only" for a Contractor-only Candidate, wrong location).
- Discover skips such jobs; one the Candidate adds by hand gets its Match Score capped.
- Salary is a Dealbreaker only if the Candidate marks it.
- _Avoid_: red flag, blocker

**Match Score**

- A 0–100 number computed by code from Requirements and Dealbreakers; never generated by the AI (ADR-0014).
- Used for sorting; not shown to the Candidate in v1.0.
- _Avoid_: rating, percentage

**Fit Level**

- The Candidate-facing summary of a Match Score: Strong, Partial, or Weak.
- _Avoid_: grade, match score (in UI)

### Artifacts

**Application**

- Everything prepared for one Job Opportunity the Candidate chose to tailor:
  - its Tailored Resume;
  - its Tailored Cover Letter, when its Profile uses a Base Letter.
- Created by tailoring.
- Not a hiring stage → Application tracking stays cut (ADR-0008, ADR-0016).
- _Avoid_: submission, application status, pipeline

**Tailored Resume**

- A frozen copy of one Profile for one Job Opportunity.
- Carries the AI edits the Candidate accepted, plus their own edits.
- Reviewed and edited in place; exported as PDF (or Word).
- Never flows back to its Profile (ADR-0012).
- Part of an Application.
- _Avoid_: adjusted resume, final resume

**Tailored Cover Letter**

- A copy of one Base Letter for one Job Opportunity, with its Slots filled by tailoring.
- Reviewed, edited and exported like a Tailored Resume.
- Never flows back to its Base Letter (ADR-0016).
- Part of an Application.
- _Avoid_: generated letter, cover letter (ambiguous alone)

**Inferred Skill**

- A soft skill, method or common tool (e.g. Agile, Kanban, Word) that tailoring proposes without direct evidence in the Profile or Candidate Facts.
- Flagged for the Candidate to check; never exported until accepted.
- Accepting it → saves it as a Candidate Fact.
- Hard skills (languages, frameworks, platforms) are never inferred → a missing one is listed as left out, for the Candidate to add (ADR-0015).
- _Avoid_: assumed skill, guessed skill

**Grounding**

- The rule: every fact an AI-tailored document states must trace to a fetched source:
  - about the Candidate → the Profile in use or Candidate Facts;
  - about the role → the Job Opportunity.
- Never made up; an Inferred Skill counts only once accepted (ADR-0005, ADR-0013, ADR-0015).
- _Avoid_: hallucination-free, fact-checking

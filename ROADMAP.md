# Job Assistant — Product Roadmap

Long-term direction, kept separate from `CONTEXT.md` (domain language) and `docs/adr/` (decisions made).

- Past v1.0 → direction only: not specified, not scheduled.
- Nothing here is a requirement until it gets its own domain-modeling and scoping pass.
- The plan is revisited after each design pass and each sprint.

## Product direction

- **Candidate** → designed for tech roles first (the founder is the first real user); widens to any profession later.
- **Goal** → personal tool + portfolio piece first → paid SaaS.
- **Billing** → subscription required, with a free trial (~7 days). Free tier / pricing → designed before a public launch.

## v1.0 — Discover & Prepare (current)

Core loop: jobs come in (Discover suggestions, or added by the Candidate) → Match Assessment → Tailor or Pass → Tailored Resume.

- **Jobs** (home) → an inbox: job list (To review · In progress · Exported · Passed) beside the selected job's Match Assessment. Every assessed job is saved (ADR-0011).
- **Discover** → daily, per Profile: Target Roles + Preferences → cheap filter → full Match Assessment of the best 30 → To review. 30/day is a starting point, tuned with the first test user.
- **Add job** → the Candidate's own job: URL, or description text when the page can't be read.
- **Match Assessment** → Requirements, Dealbreakers, Fit Level; Match Score computed by code (ADR-0014).
- **Decision** → Tailor resume · Pass (+ optional Pass Reason). Undecided jobs just stay in To review.
- **"I have this"** on a missing Requirement → adds a Candidate Fact (ADR-0013).
- **Tailored Resume** → tailored in the background → edits accepted, rejected or rewritten in place → exported as PDF (or `.docx`) (ADR-0012).
- **About you** → Preferences + Candidate Facts.
- **Profiles** → the existing editor, up to three, each with Target Roles.

### Sprints (1 week each)

| #   | Sprint           | Delivers                                                                                                                                        |
| --- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Jobs inbox       | Inbox layout; Add job (URL / description) → job snapshot; research job sources                                                                  |
| 2   | Match Assessment | Requirements → Match Score → Fit Level; "I have this"; Tailor / Pass (+ Pass Reason)                                                            |
| 3   | Discover         | Target Roles on Profiles; daily search → filter → assess best 30 → To review                                                                    |
| 4   | Tailored Resume  | Background tailoring → accept/reject/edit in place; Inferred Skills + left-out hard skills (ADR-0015) → PDF export (new) + `.docx` (+ snapshot) |
| 5   | About you        | Preferences + Candidate Facts pages; Preference suggestions from Pass Reasons                                                                   |
| 6   | Onboarding       | Real resume extraction (mocked today) → Preferences → first jobs                                                                                |
| 7   | Release          | Free trial, polish, release to self + portfolio                                                                                                 |

- Order → the inbox exists from sprint 1, so Discover drops into it without a redesign.
- Job source → LinkedIn has no API and forbids scraping; candidates are job-search APIs (Adzuna, JSearch) and company job boards (Greenhouse, Lever, Ashby). Researched in sprint 1, decided before sprint 3.
- Each sprint → detailed prototype → docs touch-up → build.

### Not in v1.0

- See ADR-0003 (browser automation, deep company research, outreach, multi-resume merging) and ADR-0008 (Application tracking, Cover Letter).
- Company size as a Preference (filter) → later. It is shown on each job card in v1.0 (from the job source or a lookup, decided during sprint 1's job-source research).

## v1.1 — Apply (Chrome extension)

Direction, not a spec:

- Open the real application page; inspect its form fields
- Resolve known answers from the Profile and Candidate Facts (form answers like notice period and work authorization become Candidate Facts here)
- Generate grounded, job-specific answers where AI is useful
- Flag unknown or ambiguous answers for the Candidate
- Fill the form and attach the right Tailored Resume
- Stop before submission → the Candidate reviews and submits

## Later directions (vision only)

| Direction                          | Idea                                                                                                                                                                   |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Cover Letter**                   | Second artifact next to the Tailored Resume, with a "why this company" section; needs its own conversational flow. Possibly a sibling Email template; both per-Profile |
| **Interview prep**                 | Mock interviews, technical quizzes, using Profile + Job Opportunity                                                                                                    |
| **Voice interview**                | A spoken "get to know you" session that proposes Candidate Facts and soft skills; shares voice tech with Interview prep                                                |
| **Inbox**                          | A Candidate email address for applications → recruiter replies tracked automatically, without a manual CRM. Costly (deliverability, privacy); to be decided            |
| **Application tracking**           | Status pipeline + Company entity, cut by ADR-0008; might come back via Inbox                                                                                           |
| **Research**                       | Deeper Company research beyond basic firmographic facts                                                                                                                |
| **Connect / Outreach / Follow Up** | Find people at the Company, grounded outreach, follow-up suggestions                                                                                                   |

## Standing principle

- Factual claims stay grounded → Profile, Candidate Facts, Job Opportunity (ADR-0005, ADR-0013).
- AI never silently overwrites stored data → every suggestion is a proposal the Candidate accepts (ADR-0006, ADR-0012).
- Consequential actions stay human → browser automation stops before submission.

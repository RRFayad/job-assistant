# Job Assistant — Product Roadmap

Long-term direction, kept separate from `CONTEXT.md` (domain language) and `docs/adr/` (decisions made).

- Past v1.0 → direction only: not specified, not scheduled.
- Nothing here is a requirement until it gets its own domain-modeling and scoping pass.
- The plan is revisited after each design pass and each sprint.

## Product direction

- **Candidate** → designed for tech roles first (the founder is the first real user); widens to any profession later.
- **Goal** → personal tool + portfolio piece first → paid SaaS.
- **Billing** → subscription required, with a free trial (~7 days). Free tier / pricing → designed before a public launch.

## v1.0 — Understand & Prepare (current)

Core loop: Profile → paste a Job Opportunity (URL, or its description text) → Match Assessment → Tailored Resume.

- **Jobs** (home) → every assessed Job Opportunity is saved (ADR-0011).
- **Match Assessment** → Requirements, Dealbreakers, Fit Level; Match Score computed by code (ADR-0014).
- **"I have this"** on a missing Requirement → adds a Candidate Fact (ADR-0013).
- **Tailored Resume** → AI edits proposed → accepted/rejected in the app → exported `.docx` (ADR-0012).
- **About you** → Preferences + Candidate Facts.
- **Profiles** → the existing editor, up to three.

### Sprints (1 week each)

| #   | Sprint           | Delivers                                                               |
| --- | ---------------- | ---------------------------------------------------------------------- |
| 1   | Jobs             | Paste URL / description → Job Opportunity snapshot → Jobs list         |
| 2   | Match Assessment | Requirements → Match Score → Fit Level; "I have this" → Candidate Fact |
| 3   | Tailored Resume  | Proposed edits → accept/reject → frozen copy → export                  |
| 4   | About you        | Preferences + Candidate Facts pages                                    |
| 5   | Onboarding       | Real resume extraction (mocked today) → Preferences → first job        |
| 6   | Release          | Free trial, polish, release to self + portfolio                        |

- Order → riskiest first: the AI core loop runs on an existing Profile by sprint 3.
- Each sprint → detailed prototype → docs touch-up → build.

### Not in v1.0

- See ADR-0003 (browser automation, deep company research, outreach, multi-resume merging) and ADR-0008 (Application tracking, Cover Letter).
- Company size in Preferences → needs a Company lookup; arrives with Discover.

## v1.1 — Discover

- Job search across sources, ranked by Match Score against the Candidate's Profiles and Preferences.
- A **Recommended** tab next to the Candidate's own jobs (to confirm in design).
- Needs: search criteria (role titles, locations, remote/onsite) and a job source. LinkedIn has no API and forbids scraping → candidates: job-search APIs (Adzuna, JSearch) or company job boards (Greenhouse, Lever, Ashby). Research before scoping.

## v1.2 — Apply (Chrome extension)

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

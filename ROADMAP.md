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

Core loop:

1. Jobs come in → Discover suggestions, or added by the Candidate.
2. Match Assessment.
3. Tailor or Pass.
4. Application → Tailored Resume + Tailored Cover Letter.

Target Candidate:

- Already has a resume and a cover letter → the app tailors both.
- Writing or improving them with AI → later (#25, #27).

### Pages

- **Jobs** (home) → an inbox:
  - Job list (To review · Passed) beside the selected job's Match Assessment.
  - Every assessed job is saved (ADR-0011).
- **Applications** → every tailored job (Tailoring, Ready to review, Exported):
  - A tailored job leaves Jobs for Applications; a toast says so.
  - Each Application → tabs: Resume · Cover Letter (ADR-0016).
- **Profiles** → the existing editor, up to three:
  - Each with Target Roles and an optional Base Letter.
  - One letter can serve several Profiles.
- **About you** → Preferences + Candidate Facts.
- **Sidebar** → Jobs, Applications (daily) above Profiles, About you (setup).

### Features

- **Discover** → daily, per Profile:
  - Target Roles + Preferences → cheap filter → full Match Assessment of the best 30 → To review.
  - 30/day is a starting point, tuned with the first test user.
- **Add job** → the Candidate's own job: URL, or description text when the page can't be read.
- **Match Assessment** → Requirements, Dealbreakers, Fit Level; Match Score computed by code (ADR-0014).
- **Decision** → Tailor · Pass (+ optional Pass Reason). Undecided jobs stay in To review.
- **"I have this"** on a missing Requirement → adds a Candidate Fact (ADR-0013).
- **Tailored Resume** → tailored in the background → edits accepted, rejected or rewritten in place → PDF (or `.docx`) (ADR-0012).
- **Tailored Cover Letter** → the Base Letter with its Slots filled → same review and export (ADR-0016). Profiles with no Base Letter skip it.

### Design

- Source of truth → Claude Design canvas: https://claude.ai/artifact/MNoH4s4hXXyPRXDiaHtUP4 (private to the owner).
- One canvas page per sprint group (e.g. "Sprint 1 · Onboarding"); click-through frames for each state.
- Designed ideal first → cut during development.

### Sprints (1 week each)

| #   | Sprint           | Canvas page                |
| --- | ---------------- | -------------------------- |
| 1   | Onboarding       | Sprint 1 · Onboarding      |
| 2   | Profiles         | Sprint 2 · Profiles        |
| 3   | About you        | Sprint 3 · About you       |
| 4   | Jobs inbox       | Sprints 4–6 · Jobs inbox   |
| 5   | Match Assessment | Sprints 4–6 · Jobs inbox   |
| 6   | Discover         | Sprints 4–6 · Jobs inbox   |
| 7   | Tailored Resume  | Sprints 7–8 · Applications |
| 8   | Cover Letter     | Sprints 7–8 · Applications |
| 9   | Release          | Sprint 9 · Shell & trial   |

**1 · Onboarding**

- Profile persistence (#4).
- Real resume extraction (mocked today) → Profile → Preferences → Target Roles (titles + seniority) → lands on Profiles.
- The extracted Profile is saved straight away; a one-time banner asks the Candidate to check it ("Looks right"), ADR-0006.
- First Profile named from the resume's title, else the first Target Role.
- Leaving halfway → resumes at that step.
- Design system (lightweight, in code):
  - Semantic tokens in `globals.css` → Fit Levels, status (blue = needs you, green = done), AI suggestion, Dealbreaker note.
  - `docs/design-system.md` → tokens, shared components, UI rules; grows each sprint.
  - Shared components (Chip, SegmentedControl, InfoTip, SuggestionCard, FitPill, StatusPill…) → built when a sprint first needs them.

**2 · Profiles**

- Target Roles on each Profile.
- Base Letter → reuse / upload / paste; Slots marked in `[brackets]` or suggested (ADR-0016).
- Optional letter step in Onboarding.

**3 · About you**

- Preferences + Candidate Facts pages.

**4 · Jobs inbox**

- Inbox layout.
- Add job (URL / description) → job snapshot.
- Research job sources.

**5 · Match Assessment**

- Requirements → Match Score → Fit Level.
- "I have this"; Tailor / Pass (+ Pass Reason).

**6 · Discover**

- Daily search → filter → assess best 30 → To review.

**7 · Tailored Resume**

- Applications page.
- Background tailoring → accept / reject / edit in place.
- Inferred Skills + left-out hard skills (ADR-0015).
- PDF export (new) + `.docx` (+ snapshot).

**8 · Cover Letter**

- Slot filling → Cover Letter tab → same review → export (ADR-0016).

**9 · Release**

- Free trial, polish, release to self + portfolio.

Notes:

- Order → the user's own path: setup (Onboarding → Profiles → About you), then the job loop. Each sprint reads only data an earlier one saves.
- Real use → the founder applies with it after sprint 7 (letter after 8); by hand until then.
- Job source → LinkedIn has no API and forbids scraping. Candidates: job-search APIs (Adzuna, JSearch), company job boards (Greenhouse, Lever, Ashby). Researched in sprint 4, decided before sprint 6.
- Each sprint → detailed prototype → docs touch-up → build.

### Not in v1.0

- See ADR-0003 (browser automation, deep company research, outreach, multi-resume merging) and ADR-0008 (Application tracking). Cover Letter is back via ADR-0016.
- AI suggestions on About you → later: Preference changes from repeated Pass Reasons, Candidate Facts proposed outside tailoring. Low value for the build cost.
- Company size as a Preference (filter) → later. It is shown on each job card in v1.0 (from the job source or a lookup, decided during sprint 4's job-source research).

## v1.1 — Apply (Chrome extension)

Direction, not a spec:

- Open the real application page; inspect its form fields
- Resolve known answers from the Profile and Candidate Facts (form answers like notice period and work authorization become Candidate Facts here)
- About you gains form-only fields:
  - Contact info (address), date of birth.
  - Opt-in voluntary self-ID → gender, race, sexual orientation, disability, veteran status.
  - Sensitive data (GDPR, LGPD) → optional, never used in matching or tailoring.
- Generate grounded, job-specific answers where AI is useful
- Flag unknown or ambiguous answers for the Candidate
- Fill the form and attach the right Tailored Resume
- Stop before submission → the Candidate reviews and submits

## Later directions (vision only)

| Direction                          | Idea                                                                                                                                                        |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Write & improve with AI**        | A Candidate interview → improves the original resume (#25) and writes a cover letter from scratch (#27). Possibly a sibling Email template                  |
| **Interview prep**                 | Mock interviews, technical quizzes, using Profile + Job Opportunity                                                                                         |
| **Voice interview**                | A spoken "get to know you" session that proposes Candidate Facts and soft skills; shares voice tech with Interview prep                                     |
| **Inbox**                          | A Candidate email address for applications → recruiter replies tracked automatically, without a manual CRM. Costly (deliverability, privacy); to be decided |
| **Application tracking**           | Status pipeline + Company entity, cut by ADR-0008; might come back via Inbox                                                                                |
| **Research**                       | Deeper Company research beyond basic firmographic facts                                                                                                     |
| **Connect / Outreach / Follow Up** | Find people at the Company, grounded outreach, follow-up suggestions                                                                                        |

## Standing principle

- Factual claims stay grounded → Profile, Candidate Facts, Job Opportunity (ADR-0005, ADR-0013).
- AI never silently overwrites stored data → every suggestion is a proposal the Candidate accepts (ADR-0006, ADR-0012).
- Consequential actions stay human → browser automation stops before submission.

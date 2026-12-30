# Tailoring may infer soft skills, flagged for the Candidate; hard skills are never inferred

**Amends:** [0005](./0005-grounding-principle-fetched-sources-only.md), [0013](./0013-candidate-facts-as-grounding-source.md).

## Context

- Strict Grounding leaves obvious gaps:
  - Someone who ran sprints in Jira almost surely knows Agile and Kanban.
  - Neither is written anywhere → tailoring could never add them.
- Letting the AI fill gaps freely would break Grounding.

## Decision

Skills are split by how risky a wrong guess is:

- **Inferred Skill** → soft skills, methods, common tools (Agile, Kanban, Jira, Word, client communication):
  - The AI may propose one without direct evidence.
  - Shown as a Tailored Resume suggestion marked "Inferred · check it", citing what it was inferred from.
  - Accepting it also saves it as a Candidate Fact.
  - Never exported until accepted → pending suggestions export as the original text.
- **Hard skill** → languages, frameworks, platforms, certifications (NestJS, Kubernetes, AWS):
  - Never inferred.
  - A missing one is listed on the Tailored Resume as "Left out · add if you have it".
  - Adding it puts it on the resume and saves it as a Candidate Fact.
- The soft / hard boundary is the AI's judgement, guided by the prompt → when unsure, treat it as hard.

## Why

- A wrong soft skill is cheap, and easy for the Candidate to catch.
- A wrong hard skill fails the first technical interview.
- Grounding still holds → every claim that reaches an export was written or confirmed by the Candidate.

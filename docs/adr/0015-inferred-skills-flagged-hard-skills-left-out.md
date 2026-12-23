# Tailoring may infer soft skills, flagged for the Candidate; hard skills are never inferred

**Amends:** [0005](./0005-grounding-principle-fetched-sources-only.md), [0013](./0013-candidate-facts-as-grounding-source.md).

Strict Grounding leaves obvious gaps: a Candidate who ran sprints in Jira almost surely knows Agile and Kanban, but neither is written anywhere, so tailoring could never add them. Letting the AI fill those gaps freely would break Grounding. We split skills by how risky a wrong guess is.

- **Inferred Skill** (soft skills, methods, common tools: Agile, Kanban, Jira, Word, client communication): the AI may propose one without direct evidence, as a Tailored Resume suggestion marked "Inferred · check it", citing what it inferred from. Accepting it also saves it as a Candidate Fact; until accepted it's never exported (pending suggestions export as the original text).
- **Hard skill** (languages, frameworks, platforms, certifications: NestJS, Kubernetes, AWS): never inferred. A missing Requirement that's a hard skill is listed on the Tailored Resume as "Left out · add if you have it"; adding it puts it on the resume and saves it as a Candidate Fact.
- Why: a wrong soft skill is cheap and easy for the Candidate to catch; a wrong hard skill fails the first technical interview. Grounding still holds, because every claim that reaches an export was written or confirmed by the Candidate.
- The soft/hard boundary is the AI's judgement, guided by the prompt; when unsure, it treats the skill as hard.

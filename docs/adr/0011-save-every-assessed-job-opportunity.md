# Save every assessed Job Opportunity, with no status pipeline

Earlier docs kept exploratory Job Opportunities unsaved until the Candidate committed to applying (ADR-0002, later left open by ADR-0008). We now save every Job Opportunity as soon as it's assessed — its fetched snapshot, its Match Assessment, and its Tailored Resume once one exists — in a plain list of jobs.

- Why: pasting a job already signals intent; in-app review of a Tailored Resume (ADR-0012) needs saved state; re-assessing the same job would repeat AI cost; and Discover's feed (ROADMAP.md) grows out of the same list.
- Not a revival of Application tracking: no status, stages, Company entity, or follow-up dates — ADR-0008 still holds.

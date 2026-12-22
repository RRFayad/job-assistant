# Save every assessed Job Opportunity, with a Job State but no hiring pipeline

Earlier docs kept exploratory Job Opportunities unsaved until the Candidate committed to applying (ADR-0002, later left open by ADR-0008). We now save every Job Opportunity as soon as it's assessed — its fetched snapshot, its Match Assessment, and its Tailored Resume once one exists — in a plain list of jobs.

- Why: pasting a job already signals intent; in-app review of a Tailored Resume (ADR-0012) needs saved state; re-assessing the same job would repeat AI cost; and Discover's suggestions land in the same list, in To review.
- Each saved job carries a Job State (To review → Tailoring → Resume ready → Exported, or Passed) — what the product has done with it. Tailoring runs in the background, so the state is what the Jobs list shows while the Candidate moves on.
- Passing keeps the job (under Passed) with an optional Pass Reason; repeated reasons let the AI propose Preference changes for the Candidate to accept.
- Not a revival of Application tracking: no hiring stages, Company entity, or follow-up dates — ADR-0008 still holds.

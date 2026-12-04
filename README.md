# OAuth Ready

A field guide to provider OAuth apps. Pick an app, see how hard setup is, how long the provider's approval takes, what can block you, and which steps an agent can do versus the developer. Type any app name or site and an agent researches it live and writes the same kind of guide.

Built for the Composio APM (integrations) take-home.

## Run it

    npm install
    cp .env.example .env.local   # add GEMINI_API_KEY from https://aistudio.google.com/apikey
    npm run dev

The library works without a key. Only live research needs it. The key stays server-side (app/api/research) and is never committed.

## What is in it

- Library: GitHub, Slack, Notion, Google, LinkedIn. Chosen to span "minutes, no approval" to "weeks of review".
- Each guide: effort, hands-on time, provider wait, setup steps tagged agent/you/shared, requirements, gotchas, blocker playbook, Composio managed-OAuth note, verification log, sources.
- Live research (/generate): Gemini with Google Search grounding. Phase 1 researches official docs with citations, phase 2 structures the result into the guide schema. Output is labelled unverified and lists what the agent was unsure about.

## Key decisions

- Approval is split by scope, listing and account. The question developers have is "what will block me", not "is there approval".
- Every load-bearing claim has a source URL and check date. Corrections found during research are kept visible.
- Unknowns are labelled unverified, never filled in.

## Limitations

- Library guides come from official documentation read on 4 Dec 2026. No real OAuth apps were created or submitted for review.
- Review times are providers' stated maximums, not measured.
- Composio managed-OAuth status was checked per toolkit page (github, slack, notion, gmail, googlecalendar, googledrive, linkedin) on 4 Dec 2026; the pages can change.
- Generated guides are not saved. Free-tier Gemini quota applies.

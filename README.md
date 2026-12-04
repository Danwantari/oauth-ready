# OAuth Ready

A field guide to provider OAuth apps, for developers building AI agents. Pick an app, see how hard setup is, how long the provider's review takes, what to do now, later and while waiting, and which steps an agent can do versus the developer. Type any app name or site and an agent researches it live and writes the same kind of guide.

Built for the Composio APM (integrations) take-home.

## Who it is for
Developers building agents that need their users to connect apps. Two moments: before building ("will this slow my launch?") and when plans change ("what does a new scope or a public launch cost me?"). Every guide answers three questions first: does it need review, how long, and what to do meanwhile.

**Metric we would watch:** the share of developers who know the review time and the auth path (managed app or their own) before they start. No usage data exists yet, so this is a goal, not a result.

## Run it

    npm install
    cp .env.example .env.local   # add GEMINI_API_KEY from https://aistudio.google.com/apikey
    npm run dev

The library works without a key. Only live research needs it. The key stays server-side (app/api/research) and is never committed. No credentials are in this repo.

## What is in it
- **Library:** GitHub, Slack, Notion, Google, LinkedIn, chosen to span "minutes, no approval" to "weeks of review".
- **Each guide:** effort, hands-on time, provider wait with who states the figure, Do now / Do after / Do while waiting, steps tagged agent / you / shared, blockers, "if you later change your mind" with costs, Composio managed-OAuth note, a tested / sourced / uncertain panel, a verification log, and sources with confidence tags (from docs / from developer reports / not sure).
- **Live research (/generate):** Gemini with Google Search grounding. Step 1 decides whether the app is real and offers OAuth, and researches official docs. Step 2 structures the result into the same guide format, with a confidence tag and source link on each claim. If the name is unknown or the app has no OAuth, it says so and writes no guide.
- **Probes:** `scripts/probe.sh` sends made-up credentials to public OAuth endpoints and prints the answers. See "What we tested".

## What we tested, what is sourced, what is uncertain
- **Tested:** the dummy-client probes (run 4 Dec 2026). They show the endpoints are live and how they reject an unknown client: GitHub 404, Notion 401 invalid_client, Google 401 "client not found", Slack and LinkedIn complain about the code first. They do not show anything about review, scopes or limits.
- **Sourced:** setup steps, review stages and durations come from each provider's official docs, read 4 Dec 2026. Every load-bearing claim is in the guide's verification log with a link.
- **Corrected along the way:** Slack's review is weeks, not days. LinkedIn is not "all partner approval", three permissions are open. Composio's managed-auth summary page did not list GitHub or Google, but the per-toolkit pages say managed OAuth is available, so we fixed our notes.
- **Uncertain:** LinkedIn partner timelines are not published. Whether adding a Google scope later needs a new review was not confirmed. Review times are provider-stated maximums, not measured.
- **Not done:** live generation has not run against a real key yet; no real OAuth app was created or submitted.

## Key decisions
- Approval is split by scope, listing and account. The developer's question is "what will block me", not "is there approval".
- Time figures say who states them (provider, developers, or nobody) and link the source. Never a promise.
- Every load-bearing claim has a source URL and a check date. Unknowns are labelled, never filled in.
- Five varied apps over many shallow ones.

## What we chose not to build, and why
- **Weekly reminder emails** (guide changed, review due): good next step, but needs accounts and a mail service, and does not prove the guidance is right.
- **Accounts and saved guides:** guides open by link. Not needed for a first version.
- **All 100 guides:** the brief says a few varied apps are enough.
- **Real OAuth app submissions:** need personal accounts and real products. We probed public endpoints with dummy clients instead.
- **Auto-published generated guides:** they stay labelled drafts until a human checks the key claims.

## Limitations
- Library guides come from official documentation read on 4 Dec 2026. No real OAuth apps were created or submitted for review.
- Review times are providers' stated maximums, not measured.
- Composio managed-OAuth status was checked per toolkit page (github, slack, notion, gmail, googlecalendar, googledrive, linkedin) on 4 Dec 2026; the pages can change.
- Generated guides are not saved. Free-tier Gemini quota applies. A confidence tag on a generated claim means the agent attached a source link, not that we checked it.

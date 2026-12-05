# OAuth Ready

A field guide to provider OAuth apps, for developers building AI agents. Pick an app, see how hard setup is, how long the provider's review takes, what to do now, later and while waiting, and which steps an agent can do versus the developer. Type any app name or site and an agent researches it live and writes the same kind of guide.

Built for the Composio APM (integrations) take-home.

## Who it is for
Developers building agents that need their users to connect apps. Two moments: before building ("will this slow my launch?") and when plans change ("what does a new scope or a public launch cost me?"). Every guide answers three questions first: does it need review, how long, and what to do meanwhile.

**Metric we would watch:** the share of developers who know the review time and the auth path (managed app or their own) before they start. No usage data exists yet, so this is a goal, not a result.

## Run it

    npm install
    cp .env.example .env.local   # add GROQ_API_KEY from https://console.groq.com/keys (or GEMINI_API_KEY from https://aistudio.google.com/apikey)
    npm run dev

The library works without a key. Only live research needs it. The key stays server-side (app/api/research) and is never committed. No credentials are in this repo.

## What is in it
- **Library:** GitHub, Slack, Notion, Google, LinkedIn, chosen to span "minutes, no approval" to "weeks of review".
- **Each guide:** effort, hands-on time, provider wait with who states the figure, Do now / Do after / Do while waiting, steps tagged agent / you / shared, blockers, "if you later change your mind" with costs, Composio managed-OAuth note, a tested / sourced / uncertain panel, a verification log, and sources with confidence tags (from docs / from developer reports / not sure).
- **Each step links out and pre-answers the common mistake:** every setup step in the library has an "open this page" link (the console or the exact docs page) and a "stuck here?" line with the most common mistake at that step and its fix.
- **Make my plan (/plan):** a button on every guide and on live results. Three answers - which app, what the agent must do (read / write / act while offline), solo or company - and the research agent (Groq, Gemini fallback) drafts a plan for that case, grounded strictly on that guide's verified facts: the smallest permissions, whether review is even needed, the order of steps, and drafts of the permission justifications, review submission answers, demo video script, privacy-policy checklist and redirect URLs. Output is validated: scopes the model names that are not in the guide's data are dropped, figures not in the verified data are flagged as unsure. With no key, a deterministic template (clearly labelled offline mode) produces the same structure and can never invent facts. Plans are shareable by URL (e.g. /plan?app=slack&goals=read,write&who=solo).
- **Live research (/generate):** a two-step agent. Step 1 researches the provider's official docs on the live web (Groq `openai/gpt-oss-120b` with its built-in `browser_search` tool; Gemini `gemini-3.5-flash` with Google Search grounding if a Gemini key is set instead), decides whether the app is real and offers OAuth, and must look up the current access-limit and eligibility rules. Step 2 is a plain JSON call with no search that structures the notes into the same guide format - per-step links and "stuck here?" lines included - with a confidence tag and source link on each claim. A claim is tagged "from docs" only when an official page states it; a console or homepage URL is never accepted as a claim source. If the name is unknown or the app has no OAuth, it says so and writes no guide.
- **Probes:** `scripts/probe.sh` sends made-up credentials to public OAuth endpoints and prints the answers. See "What we tested".

## What we tested, what is sourced, what is uncertain
- **Tested:** the dummy-client probes (run 4 Dec 2026). They show the endpoints are live and how they reject an unknown client: GitHub 404, Notion 401 invalid_client, Google 401 "client not found", Slack and LinkedIn complain about the code first. They do not show anything about review, scopes or limits.
- **Sourced:** setup steps, review stages and durations come from each provider's official docs, read 4 Dec 2026. Every load-bearing claim is in the guide's verification log with a link.
- **Corrected along the way:** Slack's review is weeks, not days. LinkedIn is not "all partner approval", three permissions are open. Composio's managed-auth summary page did not list GitHub or Google, but the per-toolkit pages say managed OAuth is available, so we fixed our notes.
- **Tested live (4 Dec 2026):** the research agent ran against a real Groq key on Dropbox, Spotify, Zoom and Asana, plus a made-up name ("Zorblax Quantum Mailer"), which it correctly refused. We then checked its claims against the official docs: it got Dropbox's 500-user dev cap and 50-user two-week clock, Spotify's quota-extension review ("up to six weeks"), Asana's one-week first response, and Zoom's review stages right. It also got things wrong: it repeated an outdated 25-user Spotify dev cap (now 5), missed that Spotify quota extensions are organization-only since May 2025, invented a 5-business-day Zoom SLA (labelled "unsure"), and attributed two Asana claims to the console URL instead of the docs page that actually states them.
- **After tightening the prompts (5 Dec 2026):** the stricter source rule worked on a fresh Spotify run - nothing was falsely tagged "from docs" and every step carried a link and a "stuck here?" line. It still did not surface the organization-only rule on its own and floated an invented figure as "unsure", which is exactly why generated guides stay labelled as drafts for a human to check.
- **Plan builder tested (5 Dec 2026):** the agent-generated plan ran for all five library apps plus a live result; every returned scope was checked against the guide's verified scope data, and unverifiable items were flagged rather than stated. The offline template fallback was tested with no key set.
- **Uncertain:** LinkedIn partner timelines are not published. Whether adding a Google scope later needs a new review was not confirmed. Review times are provider-stated maximums, not measured.
- **Not done:** no real OAuth app was created or submitted; paste-and-check (validate a pasted redirect URL or permission list) is a planned next step, not built; generated guides are checked by a human only on the claims above.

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
- **Paste-and-check** (validate a pasted redirect URL or scope list): a good next step, not built in this round.

## Limitations
- Library guides come from official documentation read on 4 Dec 2026. No real OAuth apps were created or submitted for review.
- Review times are providers' stated maximums, not measured.
- Composio managed-OAuth status was checked per toolkit page (github, slack, notion, gmail, googlecalendar, googledrive, linkedin) on 4 Dec 2026; the pages can change.
- Models (current production lineups, December 2026): Groq `openai/gpt-oss-120b` for research and `openai/gpt-oss-20b` for plan structuring (override with GROQ_MODEL / GROQ_STRUCTURE_MODEL); Gemini `gemini-3.5-flash` as the alternate provider (override with GEMINI_MODEL). Generated guides are not saved. Free-tier Groq (or Gemini) quota applies; Gemini's search grounding returned HTTP 429 on the free tier during testing, which is why Groq is the default. A confidence tag on a generated claim means the agent attached a source link, not that we checked it.

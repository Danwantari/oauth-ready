import { GuideExtras } from "./types";

// Everything here comes from the official pages listed in each guide's sources (read 4 Dec 2026)
// or from the dummy-client probes in scripts/probe.sh (run 4 Dec 2026). No developer-report sources
// were used, so nothing in the library is tagged "from developer reports".

const GH = "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app";
const SLACK = "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/";
const NOTION = "https://developers.notion.com/guides/connections-and-tokens/public-integrations/marketplace-listing";
const NOTION_OV = "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview";
const GOOGLE = "https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification";
const LI = "https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access";

export const extras: Record<string, GuideExtras> = {
  github: {
    timeBasis: { label: "Stated by provider", url: GH, note: "The docs describe no review step. Setup time is our estimate of filling in one form." },
    phases: {
      now: [
        "Decide: OAuth app or GitHub App (does your agent need to act when no user is around?).",
        "Register the app and add a callback URL for each environment.",
        "Save the client ID and secret.",
      ],
      after: [
        { when: "After an org owner approves, if your users are in an organisation that restricts OAuth apps", items: ["Users in that org can authorize the app."] },
      ],
      whileWaiting: ["There is no review to wait for. If an organisation owner has to approve the app, build the rest of the flow meanwhile."],
    },
    later: [
      { change: "You add a new environment (staging, production).", cost: "Minutes. Add its callback URL; up to 10 are allowed.", confidence: "docs", source: GH },
      { change: "Your agent needs to act without a user present.", cost: "A rebuild as a GitHub App. The docs say OAuth apps act only on behalf of a user.", confidence: "docs", source: GH },
      { change: "You hand the app to an organisation.", cost: "Organisation rules may require an owner to approve it. We did not re-read the org policy page.", confidence: "unsure" },
    ],
    evidence: {
      tested: ["Sent a token request with a made-up client to GitHub's token endpoint. It answered 404, so unknown clients are rejected. This says nothing about review, because GitHub has none to test."],
      sourced: ["Creation path, 10 callback URLs, 100 apps per owner, no review: GitHub's creation page.", "GitHub App recommendation: same page."],
      uncertain: ["Organisation approval rules were not re-read for this guide."],
    },
    probes: [
      { label: "Token endpoint, made-up client", request: "POST github.com/login/oauth/access_token with client_id=dummy", observed: "HTTP 404, body {\"error\":\"Not Found\"}", shows: "The endpoint is live and rejects a client that does not exist.", doesNotShow: "Anything about review, scopes or limits for a real app." },
    ],
  },
  slack: {
    timeBasis: { label: "Stated by provider", url: SLACK, note: "Maximums from Slack's Marketplace review guide, not measured averages. Your queue position can change them." },
    phases: {
      now: [
        "Create the app, add the smallest set of scopes you need and install it on your own workspace.",
        "Share the install link directly with early users.",
      ],
      after: [
        { when: "After the app is installed on 10 or more active workspaces", items: ["You may submit to the Marketplace."] },
        { when: "After preliminary review passes (feedback within about 10 business days)", items: ["Functional review starts: up to 10 weeks for a new app."] },
      ],
      whileWaiting: [
        "Keep distributing the install link directly. Listing is not needed to work.",
        "Write the per-scope justifications, record the demo video and prepare test accounts before you submit.",
        "Do not resubmit in a hurry: each resubmit at preliminary stage sends you to the back of that queue.",
      ],
    },
    later: [
      { change: "You change scopes or features after you are listed.", cost: "A new review, and users must reinstall to get new scopes.", confidence: "docs", source: SLACK },
      { change: "You ship an update to a listed app.", cost: "Functional review of updates: up to 6 weeks.", confidence: "docs", source: SLACK },
      { change: "You decide to list later, after launching privately.", cost: "You need the app installed on 10 or more active workspaces first.", confidence: "docs", source: SLACK },
    ],
    evidence: {
      tested: ["Sent a token request with a made-up client and code to Slack's API. It answered ok:false, invalid_code, so it checks the code before the client. The probe cannot show Marketplace review."],
      sourced: ["10 workspace prerequisite, two review stages, 10 business days, 10 weeks, 6 weeks for updates, demo video and test account rules: Slack's review guide.", "Higher rate limits for approved apps: Composio's managed-auth page links Slack's numbers."],
      uncertain: ["Review durations are maximums from the docs. We have no data on how long reviews really take."],
    },
    probes: [
      { label: "Token endpoint, made-up client", request: "POST slack.com/api/oauth.v2.access with client_id=dummy and code=x", observed: "HTTP 200, {\"ok\":false,\"error\":\"invalid_code\"}", shows: "The endpoint is live and speaks the OAuth v2 error format.", doesNotShow: "Whether a client exists (the code was rejected first), or anything about Marketplace review." },
    ],
  },
  notion: {
    timeBasis: { label: "Stated by provider", url: NOTION, note: "Notion's listing page gives 5-10 business days for a response. The OAuth integration itself has no review." },
    phases: {
      now: [
        "Choose the integration type. Skip OAuth if an internal connection is enough.",
        "Create a public connection with installation scope set to Any workspace (this cannot be changed later).",
        "Run the OAuth flow with a test workspace.",
      ],
      after: [
        { when: "After you decide to list it on the Marketplace", items: ["Submit the listing and wait for the response (5-10 business days)."] },
      ],
      whileWaiting: ["The integration already works for any workspace, so keep onboarding users while the listing is reviewed."],
    },
    later: [
      { change: "You want a Marketplace listing but chose Or select workspaces at creation.", cost: "A new connection. The scope cannot be edited and only Any workspace connections can be listed.", confidence: "docs", source: NOTION_OV },
      { change: "You delete a connection that has a listing.", cost: "The listing is deleted with it.", confidence: "docs", source: NOTION },
      { change: "A teammate needs access.", cost: "They authorize themselves, since tokens belong to the user who authorized.", confidence: "docs", source: NOTION_OV },
    ],
    evidence: {
      tested: ["Sent a token request with made-up credentials to Notion. It answered 401 invalid_client, so Notion checks client credentials and rejects unknown ones."],
      sourced: ["Public vs internal connections, permanent installation scope, 5-10 business day listing response: Notion's developer docs."],
      uncertain: ["Rejection reasons for listings were only read in general terms."],
    },
    probes: [
      { label: "Token endpoint, made-up client", request: "POST api.notion.com/v1/oauth/token with basic auth dummy:dummy", observed: "HTTP 401, {\"error\":\"invalid_client\", ...}", shows: "The endpoint is live and rejects an unknown client.", doesNotShow: "Anything about the listing review." },
    ],
  },
  google: {
    timeBasis: { label: "Stated by provider", url: GOOGLE, note: "Google states up to 10 days for sensitive scope verification and 'usually minutes' for the automated brand check. Restricted scopes: no duration stated for the security assessment in the pages we read." },
    phases: {
      now: [
        "Create the Cloud project and the consent screen (public home page, privacy policy on the same domain, verified domain).",
        "Create the OAuth client and develop in Testing mode with up to 100 test users.",
        "Work out which of your scopes are non-sensitive, sensitive or restricted.",
      ],
      after: [
        { when: "After the brand check passes", items: ["Publish within 7 days or the result expires."] },
        { when: "After you declare sensitive scopes", items: ["Submit justifications and the demo video. Wait up to 10 days, and answer follow-up emails quickly."] },
        { when: "If you use restricted scopes", items: ["Add a security assessment, then re-verify every year."] },
      ],
      whileWaiting: [
        "Keep using Testing mode with your test users (they see an unverified-app warning).",
        "Ship with non-sensitive scopes only if that works for a first version.",
        "Keep every developer contact inbox watched: the review pauses while Google waits for you.",
      ],
    },
    later: [
      { change: "You move to restricted scopes (for example raw Gmail content).", cost: "A security assessment and yearly re-verification.", confidence: "docs", source: GOOGLE },
      { change: "You want to change branding while a review is running.", cost: "You must cancel the review first.", confidence: "docs", source: GOOGLE },
      { change: "You add another sensitive scope after you are verified.", cost: "Likely another review. We did not confirm this in the pages we read.", confidence: "unsure" },
    ],
    evidence: {
      tested: ["Sent a token request and an authorize URL with a made-up client to Google. Both said the client was not found. The probe cannot show how a real review goes."],
      sourced: ["Brand check, 10 days, 7-day publish window, 100 test users, restricted-scope assessment, annual re-verification: Google's verification pages."],
      uncertain: ["Whether adding a scope later triggers a fresh review.", "Duration of the restricted-scope security assessment (not stated in the pages read)."],
    },
    probes: [
      { label: "Token endpoint, made-up client", request: "POST oauth2.googleapis.com/token with client_id=dummy", observed: "HTTP 401, invalid_client, \"The OAuth client was not found.\"", shows: "Google rejects an unknown client with a clear message.", doesNotShow: "Review state, scope sensitivity or user caps." },
      { label: "Authorize URL, made-up client", request: "GET accounts.google.com/o/oauth2/v2/auth?client_id=dummy&scope=openid ...", observed: "HTTP 302 to an invalid_client error page", shows: "Users with a wrong client ID land on an error page, not a consent screen.", doesNotShow: "What an unverified real app's warning screen looks like." },
    ],
  },
  linkedin: {
    timeBasis: { label: "Not stated by provider", url: LI, note: "Microsoft's docs publish no timeline for partner programmes. 'Days to months' is our estimate, not a provider figure." },
    phases: {
      now: [
        "Create the app and add Sign In with LinkedIn (OpenID Connect) and Share on LinkedIn from the Products tab.",
        "Build the 3-legged flow with the open permissions: profile, email, w_member_social.",
        "Decide honestly whether those three are enough for your agent.",
      ],
      after: [
        { when: "After a partner programme approves you (if you need more than the open three)", items: ["Enable that programme's product and build the extra features."] },
      ],
      whileWaiting: [
        "Ship a first version on the open permissions.",
        "Design a fallback feature set in case approval is declined.",
        "Apply to the right partner programme in your company's name at the same time.",
      ],
    },
    later: [
      { change: "You need data beyond profile, email and posting.", cost: "A partner programme application with its own bar. Approval is not guaranteed and no timeline is published.", confidence: "docs", source: LI },
      { change: "You need compliance permissions.", cost: "Not possible. They are closed to requests.", confidence: "docs", source: LI },
      { change: "You add Sales Navigator features after Marketing approval.", cost: "A separate programme (SNAP). Approval for one says nothing about another.", confidence: "docs", source: LI },
    ],
    evidence: {
      tested: ["Sent a token request with a made-up client to LinkedIn. It answered 401 and complained about the code first, so we learned the endpoint and error format but not how it treats unknown clients."],
      sourced: ["Three open permissions, closed compliance permissions, named partner programmes: Microsoft Learn's Getting Access page."],
      uncertain: ["Partner programme response times are not published. Any number you hear is not from the provider."],
    },
    probes: [
      { label: "Token endpoint, made-up client", request: "POST linkedin.com/oauth/v2/accessToken with client_id=dummy and code=x", observed: "HTTP 401, invalid_request, authorization code not found", shows: "The endpoint is live and answers in OAuth error format.", doesNotShow: "Whether a client exists (the code was rejected first), or anything about partner approval." },
    ],
  },
};

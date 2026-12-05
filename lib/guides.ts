import { Guide, GuideExtras } from "./types";
import { extras } from "./guide-extras";

type GuideBase = Omit<Guide, keyof GuideExtras>;

const CHECKED = "4 December 2026";

const github: GuideBase = {
  slug: "github",
  name: "GitHub",
  category: "Code hosting",
  tagline: "The fastest OAuth setup you will meet. No review, no approval, credentials in minutes.",
  effort: 1,
  effortNote: "One form, no gatekeepers",
  yourWork: "About 10 minutes",
  providerWait: "None. There is no review at any point.",
  waitScore: 2,
  approval: "No approval needed, ever",
  shortVersion: [
    "You create an OAuth app from your own account settings. It works for every GitHub user the moment you register it.",
    "There is no approval process at all. The only wait is the time it takes you to fill in one form.",
    "GitHub's own docs nudge new projects towards GitHub Apps instead. OAuth apps can only act on behalf of a user; GitHub Apps can also act on their own, have fine-grained permissions and use short-lived tokens. For an AI agent, that choice matters.",
  ],
  steps: [
    { title: "Open the registration form", detail: "Click your profile photo, then Settings, then Developer settings, then OAuth apps, then New OAuth App. If this is your first one, the button reads Register a new application.", owner: "both", url: "https://github.com/settings/applications/new", stuck: "You cannot find OAuth apps. Fix: it lives under your personal account settings (profile photo > Settings > Developer settings), not on a repository or organisation page." },
    { title: "Fill in the form", detail: "Application name, Homepage URL and an optional description are all public, so nothing internal goes here. Add your Authorization callback URL; you can register up to 10 of them, which covers local, staging and production.", owner: "both", url: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app", stuck: "redirect_uri mismatch errors later. Fix: the callback URL must match a registered one exactly, character for character - register every environment now, you have 10 slots." },
    { title: "Decide on token behaviour", detail: "Expiring user access tokens are on by default - keep it on unless your auth code cannot handle refresh tokens yet. Enable the device flow only if you are building for a CLI or TV.", owner: "you", url: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps", stuck: "Tempted to switch off expiring tokens to keep things simple. Fix: keep them on and implement refresh once - indefinite tokens are the ones that leak." },
    { title: "Register and collect credentials", detail: "Click Register application. You get a Client ID immediately, and you generate the client secret from the same screen. Store the secret somewhere safe; it is shown in full only once.", owner: "you", url: "https://github.com/settings/developers", stuck: "Lost the client secret. Fix: it is shown in full once - generate a new one on the same page and update your code." },
    { title: "Sanity-check: OAuth app or GitHub App?", detail: "If your agent needs to act on its own, read or write specific repositories, or use short-lived tokens, a GitHub App is the better fit. If you only need users to sign in and act as themselves, the OAuth app is enough.", owner: "both", url: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps", stuck: "Your agent must work while the user is offline. Fix: an OAuth app cannot - that is what GitHub Apps with installation tokens are for." },
  ],
  requirements: [
    "A GitHub account (free is fine).",
    "A public homepage URL for your app.",
    "An HTTPS callback URL for production (localhost works while developing).",
    "Somewhere safe to keep the client secret.",
  ],
  gotchas: [
    "Everything on the app profile is public. GitHub explicitly warns against putting internal URLs or sensitive data in it.",
    "One user or organisation can own at most 100 OAuth apps.",
    "The client secret is shown in full once. Lose it and you generate a new one.",
    "OAuth apps act only on behalf of a user. If your agent must act while no user is around, you picked the wrong app type - that is what GitHub Apps are for.",
  ],
  agentCan: [
    "Read the docs and lay out the exact clicks for you.",
    "Draft the form values: name, description, callback URLs for each environment.",
    "Write the whole OAuth flow in your codebase (authorize URL, code exchange, token refresh).",
    "Compare OAuth app vs GitHub App against what your agent actually needs to do.",
  ],
  youMust: [
    "Be signed in and click Register application - it is your account.",
    "Generate and store the client secret.",
    "If the app belongs to an organisation, get an org admin's approval where the org restricts OAuth apps.",
  ],
  blockers: [
    { symptom: "Users see a redirect_uri mismatch error at sign-in.", fix: "The callback URL in your authorize link must match a registered one exactly, character for character. Add every environment's URL (up to 10) instead of editing one back and forth." },
    { symptom: "Members of an organisation cannot authorize the app.", fix: "The organisation restricts third-party OAuth apps. An organisation owner approves the app in the org's settings, or the app moves to a GitHub App with an installation request." },
    { symptom: "The agent needs to work while the user is offline.", fix: "OAuth apps cannot do that. Rebuild the integration as a GitHub App, which can act independently with its own installation tokens." },
  ],
  composio: {
    managed: "yes",
    note: "Composio's GitHub toolkit page says managed OAuth is available (checked 4 Dec 2026, docs.composio.dev/toolkits/github), so for an agent you can skip registering this app and let users authorize Composio's app. Register your own when you want your name on the consent screen.",
  },
  verification: {
    checkedAt: CHECKED,
    entries: [
      { claim: "Creation path is Settings > Developer settings > OAuth apps > New OAuth App, and the app works immediately with no review.", status: "verified", source: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app" },
      { claim: "Up to 10 callback URLs per app; expiring user tokens on by default; device flow optional.", status: "verified", source: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app" },
      { claim: "Maximum 100 OAuth apps per user or organisation.", status: "verified", source: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app" },
      { claim: "GitHub's docs recommend considering a GitHub App instead: OAuth apps act only on behalf of a user; GitHub Apps add independent actions, fine-grained permissions and short-lived tokens.", status: "learned", source: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app", note: "This recommendation sits in a note block on the creation page itself - easy to miss." },
      { claim: "Organisations can restrict OAuth apps and require admin approval per app.", status: "unverified", note: "Standard GitHub behaviour, but the org-policy page was not re-read for this guide. Treat as likely, confirm against the authorizing-OAuth-apps doc before quoting it." },
    ],
  },
  sources: [
    { title: "Creating an OAuth app - GitHub Docs", url: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app" },
    { title: "Authorizing OAuth apps - GitHub Docs", url: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps" },
  ],
};

const slack: GuideBase = {
  slug: "slack",
  name: "Slack",
  category: "Team chat",
  tagline: "Minutes to install on your own workspace. Weeks to months if you want the whole world to install it.",
  effort: 3,
  effortNote: "Easy to build, slow to distribute",
  yourWork: "15-30 minutes to a working install",
  providerWait: "Nothing for your own workspace. Marketplace listing: up to 10 business days for the preliminary review, then up to 10 weeks for the functional review of a new app.",
  waitScore: 88,
  approval: "Only if you want public distribution",
  shortVersion: [
    "Create the app at api.slack.com/apps, add your scopes, install it to your workspace. Your credentials work immediately, and you can share an install link directly with anyone.",
    "The Slack Marketplace is a different story. Before you can even submit, your app must already be installed on 10 or more active workspaces. Then come two review stages: a preliminary check (feedback within about 10 business days) and a functional review (up to 10 weeks for a new app).",
    "Budget for the long path if being listed matters to your launch. Many teams distribute the install link directly and list later.",
  ],
  steps: [
    { title: "Create the app", detail: "Go to api.slack.com/apps and choose Create New App, from scratch or from a manifest. Pick the workspace you will develop in.", owner: "both", url: "https://api.slack.com/apps", stuck: "No workspace you may install apps to. Fix: create a free Slack workspace for development - it takes two minutes." },
    { title: "Add OAuth scopes", detail: "Under OAuth & Permissions, add the bot and user scopes your features actually call. Reviewers later ask you to justify every scope, and they reject legacy umbrella scopes, so keep the list minimal from day one.", owner: "both", url: "https://api.slack.com/apps", stuck: "Adding scopes for features you have not built yet. Fix: reviewers approve only what they can test, so extra scopes get rejected - keep the list to what works today." },
    { title: "Install to your workspace", detail: "Click Install to Workspace. You now have working tokens and can build and test end to end. No approval involved.", owner: "you", url: "https://api.slack.com/apps", stuck: "The install link fails for another workspace. Fix: expected - a workspace install is only yours. Sharing needs public distribution (next step)." },
    { title: "Prepare for distribution", detail: "Enable public distribution, set your redirect URLs, and get real usage first: Slack requires the app to be installed on 10 or more active workspaces before it accepts a Marketplace submission. You must also test the whole flow, including uninstall, on a workspace that is not your development one.", owner: "you", url: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/", stuck: "The submit button is blocked by the 10-active-workspace rule. Fix: share your install link directly first (onboarding, communities, design partners) - listing can wait, direct installs cannot be blocked." },
    { title: "Submit to the Marketplace", detail: "From your app's Submit to the Slack Marketplace page: listing details, per-scope justification, a demo video showing install, OAuth, end-to-end use and uninstall (no code editors or terminals in the video), plus test accounts with dummy data for the reviewers.", owner: "you", url: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/", stuck: "Demo video bounced. Fix: one take showing install, OAuth grant, features and uninstall - any code or terminal footage gets it rejected." },
    { title: "Survive the two-stage review", detail: "Preliminary review checks your listing and readiness (feedback within about 10 business days; every resubmit sends you to the back of this queue). Functional review installs and tests your app (up to 10 weeks for new submissions, 6 weeks for updates, but your queue position is kept when you resubmit fixes). After approval you choose when to publish.", owner: "you", url: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/", stuck: "Resubmitting after every small comment. Fix: each preliminary resubmit restarts that queue - fix every piece of feedback in one pass." },
  ],
  requirements: [
    "A Slack workspace where you are allowed to install apps.",
    "Public HTTPS pages: install/redirect URLs, privacy policy, support page.",
    "10+ active workspaces already using the app before you submit for listing.",
    "A demo video of the full flow, including uninstall, with no code or terminal footage.",
    "Test accounts (with dummy data) that reviewers can use to install and try the app.",
  ],
  gotchas: [
    "Every resubmission during the preliminary stage resets your place in that queue. Submit carefully the first time.",
    "Once listed, your live app is locked. Changing scopes or features means a new review, and users must reinstall to pick up new scopes.",
    "Apps built on coded workflows are currently not eligible for listing at all.",
    "Slack gives approved apps higher API rate limits than unapproved ones - approval is not just a badge.",
    "Do not request scopes for features you have not built yet. Reviewers only approve what they can test.",
  ],
  agentCan: [
    "Map your feature list to the minimum bot and user scopes.",
    "Draft listing copy, per-scope justifications and the review submission answers.",
    "Write a shot-list for the demo video so it covers install, OAuth, features and uninstall in one take.",
    "Track the review state and draft replies to reviewer feedback.",
  ],
  youMust: [
    "Create the app and install it under your own Slack account.",
    "Grow real usage to 10 active workspaces - no shortcut exists.",
    "Record the demo video and hand over test accounts.",
    "Decide when to publish after approval.",
  ],
  blockers: [
    { symptom: "The submit button is blocked by the active-workspace requirement.", fix: "Distribute your install link directly first (onboarding, communities, design partners). Marketplace listing can wait; direct installs cannot be blocked." },
    { symptom: "Preliminary review keeps returning the submission.", fix: "Fix every piece of feedback in one pass - each resubmit restarts the preliminary queue. Check scope justifications and that reviewers can actually install the app with your test accounts." },
    { symptom: "Message-reading triggers hit low rate limits while unapproved.", fix: "That is expected for unapproved apps. Either wait for approval, or route through an already-approved managed app (Composio runs one) if the trade-offs fit." },
    { symptom: "You need to change scopes after listing.", fix: "Ship the feature in the app first, then submit an update with a new demo video of the additions. Users reinstall to accept the new scopes; announce it in the app home or a context block." },
  ],
  composio: {
    managed: "yes",
    note: "Slack is the one toolkit where Composio runs two managed apps: Standard (approved by Slack, higher rate limits, most triggers) and Legacy (not approved, lower limits, but receives the four new-message triggers Standard misses). Pick Standard unless your product reacts to new messages; bring your own app when you need your name on the consent screen or custom scopes.",
  },
  verification: {
    checkedAt: CHECKED,
    entries: [
      { claim: "Creating an app and installing it to your own workspace is instant and needs no approval.", status: "verified", source: "https://api.slack.com/apps" },
      { claim: "Marketplace prerequisite: installed on 10 or more active workspaces (active = used in the past 28 days).", status: "verified", source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/" },
      { claim: "Preliminary review feedback takes up to 10 business days; functional review up to 10 weeks for new submissions and 6 weeks for updates.", status: "verified", source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/" },
      { claim: "Slack app review takes a few days.", status: "corrected", note: "A common assumption, and wrong for listing. The official functional review window alone is up to 10 weeks for a new app. Direct installs are the fast path, not the Marketplace.", source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/" },
      { claim: "Resubmitting during preliminary review resets your queue position; during functional review it does not.", status: "learned", source: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/" },
      { claim: "Approved Slack apps get higher API rate limits than unapproved ones.", status: "verified", source: "https://docs.composio.dev/toolkits/managed-auth", note: "Stated in Composio's managed-auth docs, which link to Slack's rate limit numbers." },
    ],
  },
  sources: [
    { title: "Slack Marketplace review process - Slack docs", url: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/" },
    { title: "Slack API: Applications (app console)", url: "https://api.slack.com/apps" },
    { title: "Managed OAuth apps - Composio docs", url: "https://docs.composio.dev/toolkits/managed-auth" },
    { title: "Gmail toolkit - Composio docs", url: "https://docs.composio.dev/toolkits/gmail" },
    { title: "Google Calendar toolkit - Composio docs", url: "https://docs.composio.dev/toolkits/googlecalendar" },
  ],
};

const notion: GuideBase = {
  slug: "notion",
  name: "Notion",
  category: "Docs and knowledge",
  tagline: "OAuth works the moment you create the integration. The Marketplace listing is optional, and that is the only review.",
  effort: 2,
  effortNote: "Quick setup, one irreversible choice",
  yourWork: "10-15 minutes",
  providerWait: "None to start using OAuth. If you choose to list on the Notion Marketplace: expect an answer within 5-10 business days.",
  waitScore: 30,
  approval: "Optional, only for a Marketplace listing",
  shortVersion: [
    "A public Notion integration speaks real OAuth and any workspace can install it immediately after you create it. Nobody at Notion needs to approve that.",
    "The only review is the Marketplace listing, which is optional and exists for discovery. Expect a response within 5-10 business days.",
    "One decision is locked in at creation: the installation scope. Choose Any workspace or you can never list the integration later - you would have to create a new one.",
  ],
  steps: [
    { title: "Pick the right integration type", detail: "Internal connection: one workspace, static token, no OAuth - enough for scripts and trusted tools. Public connection: full OAuth, installable by any workspace. Personal access token: acts as you, for personal tooling only. Do not build OAuth if an internal connection covers the need.", owner: "both", url: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview", stuck: "Building OAuth you did not need. Fix: one workspace plus trusted scripts means an internal connection with a static token - skip this whole guide." },
    { title: "Create the public connection", detail: "In the Notion Developer portal, create a connection and set the installation scope to Any workspace. This choice is permanent - it cannot be edited later, and only Any workspace connections can be listed on the Marketplace.", owner: "you", url: "https://www.notion.so/profile/integrations", stuck: "Chose the wrong installation scope. Fix: there is no edit path - create a fresh connection with Any workspace and migrate your credentials." },
    { title: "Configure capabilities and OAuth", detail: "Set the capabilities (read, write, comment, user info) your features need, and note the authorization URL and redirect URI from the Configuration tab.", owner: "both", url: "https://www.notion.so/profile/integrations", stuck: "The integration sees no pages after install. Fix: the user picks pages in the page picker during authorization - ask for them in your onboarding." },
    { title: "Run the OAuth flow", detail: "Send users to the authorization URL. Notion shows your requested capabilities, the user picks pages in the page picker, approves, and you exchange the returned code for an access token tied to that user.", owner: "both", url: "https://developers.notion.com/docs/authorization", stuck: "A teammate cannot see what the integration sees. Fix: expected - tokens belong to the user who authorized; each teammate completes the flow individually." },
    { title: "Decide on a Marketplace listing", detail: "Optional. From the Marketplace listing dashboard, publish a connection: name, description, category, images. Submit, and expect feedback by email within 5-10 business days. Rejections come with reasons, and you can fix and resubmit.", owner: "you", url: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/marketplace-listing", stuck: "Listing rejected. Fix: the email states the reasons - most are branding or baseline quality, so fix those first and resubmit." },
  ],
  requirements: [
    "A Notion account and a workspace to develop in.",
    "A redirect URI you control (HTTPS in production).",
    "For a listing: listing copy, category, logo and images, and a Marketplace profile you own or administer.",
  ],
  gotchas: [
    "Installation scope is set once, at creation, and can never be changed. Pick Or select workspaces by mistake and the integration can never be listed - you must create a new connection.",
    "Access tokens are per user. Two colleagues in the same workspace each authorize individually, and only the authorizing user can interact with the connection.",
    "During authorization, users choose exactly which pages the connection can see. If your feature silently sees nothing, the user probably granted no pages.",
    "Deleting a connection that has a listing also deletes the listing.",
  ],
  agentCan: [
    "Decide with you whether you need OAuth at all, or an internal connection is enough.",
    "Draft capabilities, redirect URIs and the authorize/exchange code.",
    "Prepare the Marketplace listing draft: copy, category, tags.",
    "Explain review feedback and draft the fixes.",
  ],
  youMust: [
    "Create the connection in your own Developer portal and make the irreversible scope choice.",
    "Own or admin the Marketplace profile that submits the listing.",
    "Resubmit after rejection - Notion emails the reasons to you.",
  ],
  blockers: [
    { symptom: "Created the connection with the wrong installation scope.", fix: "No edit path exists. Create a fresh connection with Any workspace and migrate your credentials to it." },
    { symptom: "A teammate cannot see data the integration can see.", fix: "Expected behaviour. Tokens belong to the user who authorized. Each teammate completes the OAuth flow themselves." },
    { symptom: "Marketplace listing rejected.", fix: "Read the emailed reasons, fix, resubmit. Common causes are branding or trademark issues and listings that do not meet baseline quality criteria." },
  ],
  composio: {
    managed: "yes",
    note: "Notion is in Composio's managed OAuth catalog (checked 4 Dec 2026), so for an agent integration you can skip this whole setup and let users authorize Composio's own app. Bring your own when you want your name on the consent screen.",
  },
  verification: {
    checkedAt: CHECKED,
    entries: [
      { claim: "Public connections use OAuth 2.0, install into any workspace, and work without any Notion approval.", status: "verified", source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview" },
      { claim: "Public integrations need approval before users can install them.", status: "corrected", note: "Only the optional Marketplace listing is reviewed. The OAuth flow itself works from the moment the connection exists.", source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/marketplace-listing" },
      { claim: "Installation scope is chosen at creation and cannot be changed afterwards.", status: "learned", source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview", note: "The docs flag this with a warning block. It is the single most expensive mistake here." },
      { claim: "Marketplace review responds within 5-10 business days by email; rejections include reasons and resubmission is allowed.", status: "verified", source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/marketplace-listing" },
      { claim: "Access tokens are per user; each workspace member authorizes individually.", status: "verified", source: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview" },
    ],
  },
  sources: [
    { title: "Public integrations - Notion Developers", url: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview" },
    { title: "List on the Marketplace - Notion Developers", url: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/marketplace-listing" },
  ],
};

const google: GuideBase = {
  slug: "google",
  name: "Google",
  category: "Email, calendar and files",
  tagline: "The consent screen is quick. The moment you touch sensitive data like Gmail or Calendar, you are in a reviewed process with a video, justifications and real waiting.",
  effort: 4,
  effortNote: "Layered reviews, real homework",
  yourWork: "30-60 minutes of setup, plus a demo video to script and record",
  providerWait: "Brand verification: automated, usually minutes. Sensitive scopes: up to 10 days. Restricted scopes: add a security assessment and annual re-verification.",
  waitScore: 62,
  approval: "Yes, if you use sensitive or restricted scopes",
  shortVersion: [
    "Basic sign-in (name, email, profile) needs no manual review. An automated brand check usually finishes in minutes.",
    "Sensitive scopes - reading Calendar events, writing Contacts - need Google's manual verification: per-scope written justifications, a demo video on unlisted YouTube, and up to 10 days of waiting.",
    "Restricted scopes (think raw Gmail content) add a security assessment and a yearly re-verification. Plan launch dates around this, not the other way round.",
  ],
  steps: [
    { title: "Create a Cloud project and consent screen", detail: "In Google Cloud Console, create a project, then configure the OAuth consent screen: app name, logo, support email, developer contacts, authorized domains. Your home page must be public, describe the app, and your privacy policy must live on the same domain and say how you use Google data.", owner: "both", url: "https://console.cloud.google.com/apis/credentials/consent", stuck: "Privacy policy hosted on a different domain. Fix: it must live on an authorized domain of the app and say how you access, use, store or share Google user data." },
    { title: "Create the OAuth client", detail: "Create an OAuth client ID (web application), add your redirect URIs, and enable the APIs you will call.", owner: "both", url: "https://console.cloud.google.com/apis/credentials", stuck: "redirect_uri_mismatch at sign-in. Fix: the URI in your code must match a registered one exactly, including the trailing slash - register every environment." },
    { title: "Develop in Testing mode", detail: "While the app is in Testing publishing status, only test users you list can authorize it (capped at 100), they see an unverified-app warning, and refresh tokens expire sooner. This is fine for development.", owner: "both", url: "https://support.google.com/cloud/answer/9110914", stuck: "Users hit an unverified-app warning and a cap. Fix: that is Testing mode - add early users as test users, and finish verification before launch." },
    { title: "Verify the brand", detail: "On the Branding page, submit for brand verification. The automated check usually completes in minutes. Once it passes, publish within 7 days or the result expires and you re-verify.", owner: "you", url: "https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification", stuck: "Verification expired before you published. Fix: a passed brand check expires in 7 days - publish immediately, or you verify again." },
    { title: "Declare scopes and justify them", detail: "On the Data Access page, declare every scope your app requests; the console labels each as non-sensitive, sensitive or restricted. For every sensitive scope, write what feature uses it and why a narrower scope would not work.", owner: "both", url: "https://console.cloud.google.com/apis/credentials/consent", stuck: "A scope rejected as too broad. Fix: re-justify with the exact feature flow, or downgrade - reading Calendar free/busy instead of full events is a common fix that clears review." },
    { title: "Record the demo video", detail: "Upload an unlisted YouTube video, in English, showing the OAuth grant flow, your app name on the consent screen, the client ID visible in the browser address bar, and each sensitive scope actually being used in the product.", owner: "you", url: "https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification", stuck: "Video bounced. Fix: it must be unlisted YouTube, in English, show the consent screen with your app name, the client ID in the address bar, and every sensitive scope actually used." },
    { title: "Submit and watch your inbox", detail: "Sensitive scope verification can take up to 10 days. The Trust & Safety team emails follow-up questions to your developer contacts - keep those addresses current, because the review pauses while it waits for you.", owner: "you", url: "https://support.google.com/cloud/answer/9110914", stuck: "Review seems stalled. Fix: it pauses while Google waits on you - check the Verification Center and every developer contact inbox." },
  ],
  requirements: [
    "A public home page that clearly describes the app.",
    "A privacy policy on the same domain, disclosing how you access, use, store or share Google user data.",
    "Domain ownership verified in Google Search Console.",
    "A written justification per sensitive scope, and an unlisted YouTube demo video.",
    "For restricted scopes: budget for a security assessment and repeat verification every year.",
  ],
  gotchas: [
    "Ask for the narrowest scope that works. Over-asking is the classic rejection reason.",
    "Until you are verified, users hit an unverified app warning screen, and a user cap applies. First impressions suffer.",
    "You cannot edit branding while a verification is in progress - cancel the review to change anything.",
    "A passed brand verification expires in 7 days if you do not publish it.",
    "Google recommends separate Cloud projects for testing and production.",
  ],
  agentCan: [
    "Classify the scopes you need as non-sensitive, sensitive or restricted before you write code.",
    "Draft the per-scope justifications in the format reviewers expect.",
    "Write the demo video script and shot list so one recording covers every requirement.",
    "Draft answers to Trust & Safety follow-up questions.",
  ],
  youMust: [
    "Own the Cloud project, the domain and the Search Console verification.",
    "Record the demo video and upload it to your YouTube account.",
    "Respond to review emails - the clock pauses until you do.",
    "Pay for and schedule the security assessment if you need restricted scopes.",
  ],
  blockers: [
    { symptom: "Users see This app isn't verified and cannot continue past a cap.", fix: "That is Testing mode. Add early users as test users while you complete verification; do not launch publicly before it clears." },
    { symptom: "A scope is rejected as too broad.", fix: "Re-justify with the exact feature flow, or switch to a narrower scope and change the feature to match. Reading Calendar free/busy instead of full events is a common downgrade that clears review." },
    { symptom: "The review seems stalled.", fix: "Check the Verification Center and every contact inbox. Reviews pause while Google waits on an answer from you." },
    { symptom: "You edited the consent screen mid-review.", fix: "Branding is locked during review. Cancel the verification, edit, and resubmit - or wait it out." },
  ],
  composio: {
    managed: "yes",
    note: "Composio's Gmail, Google Calendar and Google Drive toolkit pages each say managed OAuth is available (checked 4 Dec 2026). Users can authorize Composio's Google app, which sidesteps the verification wait for the managed route. If you bring your own Google app instead, everything above applies.",
  },
  verification: {
    checkedAt: CHECKED,
    entries: [
      { claim: "Brand verification is automated and usually completes in minutes; results expire if not published within 7 days.", status: "verified", source: "https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification" },
      { claim: "Sensitive scope verification can take up to 10 days and requires per-scope justifications plus an unlisted YouTube demo video.", status: "verified", source: "https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification" },
      { claim: "Restricted scopes require a security assessment, and apps using them re-verify annually.", status: "verified", source: "https://support.google.com/cloud/answer/9110914" },
      { claim: "Getting verified is one review.", status: "corrected", note: "It is at least two separate tracks - an automated brand check and a manual sensitive/restricted scope review - with different timelines. Guides that quote a single duration are mixing them up.", source: "https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification" },
      { claim: "Testing mode caps at 100 test users, shows an unverified warning, and shortens refresh token lifetime.", status: "verified", source: "https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification" },
      { claim: "Gmail, Calendar and Drive have Composio-managed OAuth.", status: "verified", note: "Earlier the managed-auth list did not show them; the per-toolkit pages do say available.", source: "https://docs.composio.dev/toolkits/gmail" },
    ],
  },
  sources: [
    { title: "Sensitive scope verification - Google for Developers", url: "https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification" },
    { title: "OAuth App Verification Help Center - Google Cloud", url: "https://support.google.com/cloud/answer/9110914" },
    { title: "Managed OAuth apps - Composio docs", url: "https://docs.composio.dev/toolkits/managed-auth" },
  ],
};

const linkedin: GuideBase = {
  slug: "linkedin",
  name: "LinkedIn",
  category: "Professional network",
  tagline: "Sign-in and posting are self-serve. Nearly everything worth building an agent on sits behind a partner programme.",
  effort: 3,
  effortNote: "Two-minute start, gated growth",
  yourWork: "10-15 minutes for the open permissions",
  providerWait: "None for open permissions. Partner programmes (Marketing, Sales, Talent): days to months, and approval is not guaranteed.",
  waitScore: 70,
  approval: "Self-serve for 3 permissions; partner approval for the rest",
  shortVersion: [
    "Every developer gets exactly three permissions without asking anyone: profile, email, and posting as a member (w_member_social). Enable them yourself in the Products tab.",
    "Marketing, Sales Navigator and Talent APIs are partner programmes with applications. Compliance APIs are closed - you cannot request them at all.",
    "Design your agent's first version around the open three, and treat partner access as a separate project with its own timeline.",
  ],
  steps: [
    { title: "Create the app", detail: "In the LinkedIn Developer Portal, create an app. You get a client ID and secret immediately.", owner: "both", url: "https://www.linkedin.com/developers/apps", stuck: "App creation asks for a company page. Fix: link a LinkedIn Page you administer - the app cannot exist without one." },
    { title: "Enable the open products", detail: "On the app's Products tab, add Sign In with LinkedIn using OpenID Connect (profile, email) and Share on LinkedIn (w_member_social). These are self-serve and need no approval.", owner: "you", url: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access", stuck: "Hunting for a scopes list. Fix: on LinkedIn you enable Products, and the products grant the scopes - there is no free-form scope box." },
    { title: "Build the 3-legged flow", detail: "Standard authorization code flow: redirect the member to LinkedIn's authorize URL with your scopes, exchange the returned code for a token, call the API as that member.", owner: "both", url: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow", stuck: "403 on an endpoint you saw in a tutorial. Fix: the tutorial predates permission gating - only profile, email and w_member_social are open." },
    { title: "Assess honestly whether open scopes are enough", detail: "Profile + email + posting covers sign-in and share-back. Reading company pages, ads data, Sales Navigator or recruiting data all require partner approval.", owner: "both", url: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access", stuck: "Assuming reading company data is open. Fix: it is not - anything beyond the open three needs a partner programme." },
    { title: "Apply to a partner programme if needed", detail: "Marketing developers apply for the Advertising API product in the portal; sales integrations apply to the SNAP programme; talent integrations apply to Recruiter System Connect, Apply Connect, Apply with LinkedIn or Premium Job Posting. Each has its own bar and timeline.", owner: "you", url: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access", stuck: "Applying too late. Fix: apply early, treat the wait as weeks to months, and ship the open-permission version first - approval is not guaranteed." },
  ],
  requirements: [
    "A LinkedIn account in good standing.",
    "A registered product with a clear use case - partner applications ask for it.",
    "HTTPS redirect URLs for production.",
    "Patience and a fallback plan if you apply to a partner programme.",
  ],
  gotchas: [
    "The permission names are asymmetric: w_member_social (posting as a member) is open, but reading a member's network or organisation data is not.",
    "Compliance permissions (r_compliance, w_compliance) are closed. No application path exists.",
    "Partner approval is per programme. Being approved for Marketing says nothing about Sales Navigator.",
    "Plan features around what is approved today, not what you have applied for - applications can be declined.",
  ],
  agentCan: [
    "Tell you in one minute whether your feature idea fits the open permissions or needs a partner programme.",
    "Write the OAuth code flow and the posting integration.",
    "Draft the partner programme application answers from your product description.",
    "Design a fallback feature set that works on open permissions while you wait.",
  ],
  youMust: [
    "Create the app under your own LinkedIn account.",
    "Submit partner applications in your company's name - they evaluate the business, not the code.",
    "Decide the fallback scope if approval does not come.",
  ],
  blockers: [
    { symptom: "The API returns 403 for an endpoint you saw in a tutorial.", fix: "The tutorial predates permission gating. Check the current permissions table: if it is not profile, email or w_member_social, it needs a partner programme." },
    { symptom: "You need Sales Navigator or Recruiter data.", fix: "Apply to SNAP or the talent programmes early - treat the wait as weeks to months and build the open-permission version first." },
    { symptom: "You need compliance archiving.", fix: "Stop. Those permissions are closed to new applicants; find a vendor who already has them instead of building." },
  ],
  composio: {
    managed: "yes",
    note: "LinkedIn is in Composio's managed OAuth catalog (checked 4 Dec 2026). For an agent, that means users can authorize Composio's already-approved app instead of you waiting on a partner programme - a genuinely useful shortcut on this provider.",
  },
  verification: {
    checkedAt: CHECKED,
    entries: [
      { claim: "Only three permissions are open to all developers: profile, email, w_member_social, all self-serve via the Products tab.", status: "verified", source: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access" },
      { claim: "LinkedIn API access requires partner approval.", status: "corrected", note: "Only beyond the open three. Sign-in and member posting are instant; the partner wall starts at Marketing, Sales and Talent data.", source: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access" },
      { claim: "Compliance permissions are closed and cannot be requested.", status: "verified", source: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access" },
      { claim: "Sales Navigator access requires SNAP partnership; talent integrations have four named programmes.", status: "verified", source: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access" },
      { claim: "Typical partner programme response times.", status: "unverified", note: "Microsoft's docs do not publish a timeline. Days to months is an estimate - treat any specific number you hear elsewhere with suspicion." },
    ],
  },
  sources: [
    { title: "Getting Access to LinkedIn APIs - Microsoft Learn", url: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access" },
    { title: "LinkedIn 3-legged OAuth flow - Microsoft Learn", url: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow" },
  ],
};

export const guides: Guide[] = [github, slack, notion, google, linkedin].map((g) => ({ ...g, ...extras[g.slug] }));

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}

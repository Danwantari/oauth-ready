// Per-provider facts for the plan builder, taken from each library guide's
// verified entries (all read from official docs, 4 Dec 2026).

export type Goal = "read" | "write" | "offline";

export interface AppPlanData {
  slug: string;
  scopesUrl: string;      // where scopes/permissions are set
  consoleUrl: string;     // the developer console
  redirectPath: string;   // suggested callback path
  scopeSets: Partial<Record<Goal, { scope: string; why: string }[]>>;
  offlineNote?: string;   // what "act while the user is offline" means here
  reviewNeeded: string;   // when a review is needed
  reviewNotNeeded: string; // when it is not
  soloNote?: string;      // what changes for a solo developer
}

export const planData: Record<string, AppPlanData> = {
  github: {
    slug: "github",
    scopesUrl: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps",
    consoleUrl: "https://github.com/settings/developers",
    redirectPath: "/api/auth/callback/github",
    scopeSets: {
      read: [
        { scope: "read:user", why: "reads the user's profile, the minimum for sign-in" },
        { scope: "user:email", why: "reads the user's email addresses" },
        { scope: "public_repo", why: "reads code in public repositories only - skip it if you never touch code" },
      ],
      write: [
        { scope: "repo", why: "full read/write on private repositories - the only write scope for code, so justify exactly which actions the agent takes" },
      ],
      offline: [],
    },
    offlineNote: "An OAuth app cannot act while the user is offline. For that you need a GitHub App with installation tokens - plan for it from the start instead of rebuilding later.",
    reviewNeeded: "Never. GitHub has no review for OAuth apps at any point.",
    reviewNotNeeded: "Always - no approval exists for OAuth apps. (Organisations can still block third-party apps per org policy.)",
    soloNote: "Nothing changes - everything is self-serve on a free account.",
  },
  slack: {
    slug: "slack",
    scopesUrl: "https://api.slack.com/apps",
    consoleUrl: "https://api.slack.com/apps",
    redirectPath: "/api/auth/callback/slack",
    scopeSets: {
      read: [
        { scope: "channels:read", why: "lists public channels the agent may read" },
        { scope: "channels:history", why: "reads messages in public channels - justify exactly what the agent does with message content" },
      ],
      write: [
        { scope: "chat:write", why: "posts messages as the app - the one scope most agents actually need" },
      ],
      offline: [],
    },
    offlineNote: "Bot tokens act any time without the user present, so bot scopes already cover offline work. User tokens act as the user and follow their session.",
    reviewNeeded: "Only for a Slack Marketplace listing: preliminary review (~10 business days) then functional review (up to 10 weeks), and you need 10+ active workspaces before you may submit.",
    reviewNotNeeded: "Your own workspace, and sharing an install link directly with any number of workspaces - no approval involved.",
    soloNote: "Nothing changes for building or direct distribution. A Marketplace listing asks for a support page and listing copy, not a company.",
  },
  notion: {
    slug: "notion",
    scopesUrl: "https://www.notion.so/profile/integrations",
    consoleUrl: "https://www.notion.so/profile/integrations",
    redirectPath: "/api/auth/callback/notion",
    scopeSets: {
      read: [
        { scope: "Read content", why: "capability to read pages and databases the user shares in the page picker" },
      ],
      write: [
        { scope: "Update content", why: "edit existing pages" },
        { scope: "Insert content", why: "create new pages and entries" },
      ],
      offline: [],
    },
    offlineNote: "Notion access tokens are long-lived and act independently of the user's session, so offline work needs nothing extra.",
    reviewNeeded: "Only if you list on the Notion Marketplace (optional, discovery only): expect an answer within 5-10 business days.",
    reviewNotNeeded: "Creating a public connection and having any workspace install it - no approval. Internal connections skip OAuth entirely.",
    soloNote: "If this is only for your own workspace, use an internal connection instead - static token, no OAuth, no review.",
  },
  google: {
    slug: "google",
    scopesUrl: "https://console.cloud.google.com/apis/credentials/consent",
    consoleUrl: "https://console.cloud.google.com/apis/credentials",
    redirectPath: "/api/auth/callback/google",
    scopeSets: {
      read: [
        { scope: "openid, email, profile", why: "sign-in only - non-sensitive, no manual review" },
        { scope: "calendar.readonly", why: "reads Calendar events - sensitive, needs verification; consider freebusy instead if you only need availability" },
        { scope: "gmail.readonly", why: "reads Gmail content - restricted, adds a security assessment; avoid unless email content is the product" },
      ],
      write: [
        { scope: "calendar.events", why: "creates and edits Calendar events - sensitive, needs verification" },
        { scope: "gmail.send", why: "sends mail as the user - sensitive; much narrower than reading mail, prefer it if you only send" },
        { scope: "drive.file", why: "only files the app creates or the user picks - far narrower than full Drive access" },
      ],
      offline: [],
    },
    offlineNote: "Request access_type=offline with prompt=consent to get a refresh token. Store it; Google only returns it on the first grant.",
    reviewNeeded: "Any sensitive scope: manual verification with per-scope justifications and an unlisted YouTube demo video, up to 10 days. Restricted scopes (raw Gmail content) add a paid security assessment and annual re-verification.",
    reviewNotNeeded: "Non-sensitive scopes only (openid, email, profile): an automated brand check, usually minutes.",
    soloNote: "Nothing changes for verification - a solo developer can verify. Restricted scopes need a paid security assessment, which is the real solo blocker.",
  },
  linkedin: {
    slug: "linkedin",
    scopesUrl: "https://www.linkedin.com/developers/apps",
    consoleUrl: "https://www.linkedin.com/developers/apps",
    redirectPath: "/api/auth/callback/linkedin",
    scopeSets: {
      read: [
        { scope: "openid, profile", why: "sign-in with name and headline - self-serve" },
        { scope: "email", why: "reads the member's email - self-serve" },
      ],
      write: [
        { scope: "w_member_social", why: "posts as the member - the only open write permission; everything beyond it is a partner programme" },
      ],
      offline: [],
    },
    offlineNote: "Open products issue member tokens with no refresh path - when the token expires the member re-authorizes. Design for that instead of background access.",
    reviewNeeded: "Anything beyond profile, email and w_member_social (Marketing, Sales Navigator, Talent APIs): partner programme applications, days to months, not guaranteed.",
    reviewNotNeeded: "The open three permissions - self-serve in the Products tab, no approval.",
    soloNote: "Partner applications evaluate the business, not the code. Solo builders should design around the open three first.",
  },
};

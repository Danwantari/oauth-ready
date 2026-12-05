import { GeneratedGuide } from "./types";
import { AppPlanData, Goal, planData } from "./plan-data";
import { getGuide } from "./guides";

export interface PlanAnswers {
  slug?: string;                 // library guide
  liveGuide?: GeneratedGuide;    // or a live research result
  goals: Goal[];
  who: "solo" | "company";
}

export interface Plan {
  appName: string;
  who: string;
  scopes: { scope: string; why: string }[];
  review: { needed: string; detail: string };
  order: string[];
  artifacts: {
    justifications: { scope: string; text: string }[];
    reviewAnswers: { q: string; a: string }[];
    videoScript: string[];
    privacyChecklist: string[];
    redirectUrls: string[];
  };
  caveats: string[];
  mode?: "llm" | "template";
}

const GOAL_LABEL: Record<Goal, string> = {
  read: "read the user's data",
  write: "write or act as the user",
  offline: "act while the user is offline",
};

export function buildPlan(a: PlanAnswers): Plan {
  const data: AppPlanData | undefined = a.slug ? planData[a.slug] : undefined;
  const appName = (a.slug && getGuide(a.slug)?.name) || a.liveGuide?.name || "this app";
  const caveats: string[] = [];

  // --- scopes ---
  let scopes: { scope: string; why: string }[] = [];
  if (data) {
    for (const g of a.goals) scopes.push(...(data.scopeSets[g] || []));
    if (a.goals.includes("offline") && data.offlineNote) caveats.push(data.offlineNote);
  } else if (a.liveGuide) {
    const g = a.liveGuide;
    const scopeClaims = (g.claims || []).filter((c) => /scope|permission|capabilit/i.test(c.claim));
    if (scopeClaims.length) {
      scopes = scopeClaims.map((c) => ({ scope: c.claim, why: `tagged ${c.confidence === "docs" ? "from docs" : "not sure"} by the research agent - confirm against the linked source` }));
    } else {
      scopes = [{
        scope: "The smallest set that covers: " + a.goals.map((x) => GOAL_LABEL[x]).join(", "),
        why: "The generated guide lists the scopes in its setup steps - take only those, nothing extra.",
      }];
    }
    caveats.push("This plan is built from an unverified generated guide. Check every scope and review claim against the linked sources before you submit anything.");
  }

  // --- review ---
  let review: Plan["review"];
  if (data) {
    review = { needed: data.reviewNeeded, detail: "Not needed: " + data.reviewNotNeeded };
  } else if (a.liveGuide) {
    review = {
      needed: a.liveGuide.approval + " (provider wait: " + a.liveGuide.providerWait + ")",
      detail: "Time basis: " + a.liveGuide.timeBasis.label + (a.liveGuide.timeBasis.url ? " - " + a.liveGuide.timeBasis.url : " - no provider source found"),
    };
  } else {
    review = { needed: "Unknown", detail: "" };
  }
  if (a.who === "solo" && data?.soloNote) caveats.push(data.soloNote);
  if (a.who === "solo" && a.liveGuide) {
    const orgRule = (a.liveGuide.claims || []).find((c) => /organiz|company|business|MAU|partner program/i.test(c.claim));
    if (orgRule) caveats.push("Solo developer warning: the agent found an organisation-level rule - \"" + orgRule.claim + "\". Check it first; it may block you entirely.");
  }

  // --- order of steps ---
  const order: string[] = [];
  if (data) {
    order.push(
      `Open the console: ${data.consoleUrl}`,
      `Register the app and set the redirect URLs (below) exactly as your code sends them`,
      `Add only the permissions your goals need: ${scopes.map((s) => s.scope).join(", ") || "none beyond sign-in"}`,
      "Install or authorize with your own account and test the full flow end to end",
    );
    if (/marketplace|listing|verification|partner/i.test(review.needed)) {
      order.push("If you need public distribution or gated scopes: prepare the review materials (drafted below) and submit");
    }
  } else if (a.liveGuide) {
    for (const s of a.liveGuide.steps) order.push(`${s.title}: ${s.detail}`);
  }

  // --- artifacts ---
  const justifications = scopes.map((s) => ({
    scope: s.scope,
    text: `${appName} requests ${s.scope}: ${s.why}. It is not used for analytics, advertising or any secondary purpose, and no narrower scope covers this feature.`,
  }));

  const reviewAnswers = [
    { q: "What does your app do?", a: `${appName} lets a user's AI agent ${a.goals.map((g) => GOAL_LABEL[g]).join(" and ")} on their behalf, only after they authorize it.` },
    { q: "Who is it for?", a: a.who === "solo" ? "A single developer's own product and its users." : "Customers of our product who connect their own accounts." },
    { q: "How is each permission used?", a: justifications.map((j) => j.text).join(" ") || "Only sign-in permissions are used." },
    { q: "How is user data stored?", a: "Tokens are stored encrypted and never logged. User data is used only to provide the requested feature and is not sold or shared." },
    { q: "Test account for reviewers", a: "Provided: a test account with dummy data and the exact steps to install, authorize, use and uninstall the app." },
  ];

  const videoScript = [
    `Shot 1: open the product and click "Connect ${appName}".`,
    "Shot 2: the provider consent screen, with the app name and requested permissions clearly visible.",
    "Shot 3: approve, return to the product, show the connected state.",
    `Shot 4: use the feature that needs each requested permission (${a.goals.map((g) => GOAL_LABEL[g]).join(", ")}).`,
    "Shot 5: disconnect or uninstall, and show the integration stops working. No code editors or terminals anywhere in the video.",
  ];

  const privacyChecklist = [
    "A public URL that hosts the policy, on the same domain you register with the provider.",
    "What data you access, named per provider scope.",
    "How you use it - the feature, in plain words.",
    "How and where it is stored, and for how long.",
    "Whether it is ever shared or sold (say no explicitly if so).",
    "A contact email for data requests and deletion.",
  ];

  const redirectUrls = data
    ? [`https://<your-domain>${data.redirectPath}`, `http://localhost:3000${data.redirectPath} (development only)`]
    : [`https://<your-domain>/api/auth/callback/${a.liveGuide ? a.liveGuide.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") : "provider"}`, "the exact URL your OAuth code sends - register it character for character"];

  return { appName, who: a.who, scopes, review, order, artifacts: { justifications, reviewAnswers, videoScript, privacyChecklist, redirectUrls }, caveats };
}

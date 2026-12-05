"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { guides } from "@/lib/guides";
import type { Plan } from "@/lib/plan";

type Goal = "read" | "write" | "offline";
const GOAL_LABELS: Record<Goal, string> = {
  read: "Read the user's data",
  write: "Write or act as the user",
  offline: "Act while the user is offline",
};

function PlanInner() {
  const params = useSearchParams();
  const presetSlug = params.get("app") || "";
  const isLive = params.get("src") === "live";
  const [slug, setSlug] = useState(presetSlug);
  const [liveGuide, setLiveGuide] = useState<unknown>(null);
  const [goals, setGoals] = useState<Goal[]>(["read"]);
  const [who, setWho] = useState<"solo" | "company" | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isLive) {
      try {
        const raw = sessionStorage.getItem("livePlanGuide");
        if (raw) setLiveGuide(JSON.parse(raw));
      } catch { /* ignore */ }
      return;
    }
    // Shareable plan link: /plan?app=slack&goals=read,write&who=solo auto-builds.
    const g = (params.get("goals") || "").split(",").filter((x): x is Goal => ["read", "write", "offline"].includes(x));
    const w = params.get("who");
    if (presetSlug && g.length && (w === "solo" || w === "company") && !started.current) {
      started.current = true;
      setGoals(g);
      setWho(w);
      submit({ slug: presetSlug, goals: g, who: w });
    }
  }, [isLive]);

  function toggleGoal(g: Goal) {
    setGoals((cur) => (cur.includes(g) ? cur.filter((x) => x !== g) : [...cur, g]));
  }

  const started = useRef(false);

  async function submit(args?: { slug?: string; liveGuide?: unknown; goals: Goal[]; who: "solo" | "company" }) {
    setLoading(true);
    setError("");
    setPlan(null);
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args ? (args.slug ? { slug: args.slug, goals: args.goals, who: args.who } : { liveGuide: args.liveGuide, goals: args.goals, who: args.who }) : isLive ? { liveGuide, goals, who } : { slug, goals, who }),
      });
      const json = await res.json();
      if (!res.ok) setError(json.error || "Could not build the plan.");
      else setPlan(json as Plan);
    } catch {
      setError("Network error. Check the dev server and try again.");
    } finally {
      setLoading(false);
    }
  }

  const appFixed = isLive || !!presetSlug;
  const appName = isLive ? (liveGuide as { name?: string } | null)?.name : guides.find((g) => g.slug === slug)?.name;

  return (
    <div className="wrap" style={{ paddingTop: 48, maxWidth: 760 }}>
      <div className="kicker">Make my plan</div>
      <h1 style={{ margin: "8px 0 10px" }}>Your case, not the general case</h1>
      <p style={{ color: "var(--ink-2)", maxWidth: 700, fontSize: 16.5 }}>
        Three answers turn a guide into a plan: the smallest permissions to ask for, whether you even
        need a review, the order of steps, and drafts of the submission materials.
      </p>

      <section className="panel panel-pad rise" style={{ marginTop: 26 }}>
        <h2 className="h3q">1. Which app?</h2>
        {appFixed ? (
          <p style={{ marginTop: 8, fontSize: 15.5 }}><strong>{appName || (isLive ? "your generated guide" : slug)}</strong>{isLive && !liveGuide ? " (open this page from a live result's Make my plan button)" : ""}</p>
        ) : (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
            {guides.map((g) => (
              <button key={g.slug} className={slug === g.slug ? "btn" : "chip"} style={{ cursor: "pointer", border: "1px solid var(--line)", background: slug === g.slug ? undefined : "transparent", padding: "6px 14px" }} onClick={() => setSlug(g.slug)}>
                {g.name}
              </button>
            ))}
          </div>
        )}

        <h2 className="h3q" style={{ marginTop: 22 }}>2. What must the agent do?</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
          {(Object.keys(GOAL_LABELS) as Goal[]).map((g) => (
            <button key={g} className={goals.includes(g) ? "btn" : "chip"} style={{ cursor: "pointer", border: "1px solid var(--line)", background: goals.includes(g) ? undefined : "transparent", padding: "6px 14px" }} onClick={() => toggleGoal(g)}>
              {GOAL_LABELS[g]}
            </button>
          ))}
        </div>

        <h2 className="h3q" style={{ marginTop: 22 }}>3. Who is building this?</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
          <button className={who === "solo" ? "btn" : "chip"} style={{ cursor: "pointer", border: "1px solid var(--line)", background: who === "solo" ? undefined : "transparent", padding: "6px 14px" }} onClick={() => setWho("solo")}>Solo developer</button>
          <button className={who === "company" ? "btn" : "chip"} style={{ cursor: "pointer", border: "1px solid var(--line)", background: who === "company" ? undefined : "transparent", padding: "6px 14px" }} onClick={() => setWho("company")}>A company</button>
        </div>

        <button className="btn" style={{ marginTop: 24 }} disabled={loading || !who || (!slug && !isLive) || (isLive && !liveGuide) || !goals.length} onClick={() => submit()}>
          {loading ? "Building..." : "Make my plan"}
        </button>
        {error && <p style={{ color: "var(--warn, #b3492f)", marginTop: 10, fontSize: 14.5 }}>{error}</p>}
      </section>

      {plan && (
        <div className="rise" style={{ marginTop: 36, display: "grid", gap: 28 }}>
          <p className="mono" style={{ fontSize: 12, color: "var(--ink-2)" }}>
            {plan.mode === "llm"
              ? "DRAFTED BY THE AGENT FROM THIS GUIDE'S VERIFIED FACTS ONLY - ANYTHING IT COULD NOT VERIFY IS FLAGGED BELOW"
              : "OFFLINE TEMPLATE (NO RESEARCH KEY SET) - SET GROQ_API_KEY OR GEMINI_API_KEY FOR THE AGENT-GENERATED VERSION"}
          </p>
          <section>
            <h2 className="h2" style={{ border: "none", paddingTop: 0 }}>Ask for exactly these permissions</h2>
            <ul style={{ marginTop: 10, paddingLeft: 20, display: "grid", gap: 8, fontSize: 15 }}>
              {plan.scopes.map((s, i) => <li key={i}><strong>{s.scope}</strong> - {s.why}</li>)}
            </ul>
          </section>

          <section>
            <h2 className="h2" style={{ border: "none", paddingTop: 0 }}>Do you even need a review?</h2>
            <p style={{ marginTop: 8, fontSize: 15.5 }}><strong>Needed:</strong> {plan.review.needed}</p>
            <p style={{ marginTop: 6, fontSize: 15.5 }}>{plan.review.detail}</p>
          </section>

          {plan.caveats.length > 0 && (
            <section className="note">
              <strong>Watch out for your case:</strong>
              <ul style={{ marginTop: 8, paddingLeft: 20, display: "grid", gap: 6, fontSize: 14.5 }}>
                {plan.caveats.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </section>
          )}

          <section>
            <h2 className="h2" style={{ border: "none", paddingTop: 0 }}>The order of steps for you</h2>
            <ol style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 8, fontSize: 15 }}>
              {plan.order.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </section>

          <section>
            <h2 className="h2" style={{ border: "none", paddingTop: 0 }}>Draft: permission justifications</h2>
            <p style={{ color: "var(--ink-2)", fontSize: 14, marginTop: 4 }}>Edit these into your own words before submitting.</p>
            <ul style={{ marginTop: 10, paddingLeft: 20, display: "grid", gap: 10, fontSize: 14.5 }}>
              {plan.artifacts.justifications.map((j, i) => <li key={i}><strong>{j.scope}:</strong> {j.text}</li>)}
            </ul>
          </section>

          <section>
            <h2 className="h2" style={{ border: "none", paddingTop: 0 }}>Draft: review submission answers</h2>
            <ul style={{ marginTop: 10, paddingLeft: 20, display: "grid", gap: 10, fontSize: 14.5 }}>
              {plan.artifacts.reviewAnswers.map((r, i) => <li key={i}><strong>{r.q}</strong> {r.a}</li>)}
            </ul>
          </section>

          <section>
            <h2 className="h2" style={{ border: "none", paddingTop: 0 }}>Draft: demo video script</h2>
            <ol style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 8, fontSize: 14.5 }}>
              {plan.artifacts.videoScript.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </section>

          <section>
            <h2 className="h2" style={{ border: "none", paddingTop: 0 }}>Privacy policy checklist</h2>
            <ul style={{ marginTop: 10, paddingLeft: 20, display: "grid", gap: 8, fontSize: 14.5 }}>
              {plan.artifacts.privacyChecklist.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          </section>

          <section>
            <h2 className="h2" style={{ border: "none", paddingTop: 0 }}>Redirect URLs to register</h2>
            <ul className="mono" style={{ marginTop: 10, paddingLeft: 20, display: "grid", gap: 8, fontSize: 13.5 }}>
              {plan.artifacts.redirectUrls.map((u, i) => <li key={i}>{u}</li>)}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}

export default function PlanPage() {
  return (
    <Suspense>
      <PlanInner />
    </Suspense>
  );
}

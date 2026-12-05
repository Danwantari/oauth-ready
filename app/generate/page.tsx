"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import GuideView from "@/components/GuideView";
import { ResearchOutcome } from "@/lib/types";

const PHASES = [
  "Searching for the provider's official OAuth documentation",
  "Reading setup steps, review policies and marketplace rules",
  "Checking which scopes are self-serve and which are gated",
  "Writing the guide and listing what is uncertain",
];

type Result = ResearchOutcome;

function GenerateInner() {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get("q") || "");
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<{ message: string; noKey?: boolean } | null>(null);
  const started = useRef(false);

  async function run(query: string) {
    setLoading(true);
    setError(null);
    setResult(null);
    setPhase(0);
    const timer = setInterval(() => setPhase((p) => Math.min(p + 1, PHASES.length - 1)), 6000);
    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError({ message: json.message || "Research failed.", noKey: json.error === "no-key" });
      } else {
        setResult(json as Result);
      }
    } catch {
      setError({ message: "Network error. Check the dev server and try again." });
    } finally {
      clearInterval(timer);
      setLoading(false);
    }
  }

  useEffect(() => {
    const initial = params.get("q");
    if (initial && !started.current) {
      started.current = true;
      run(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="wrap" style={{ paddingTop: 48 }}>
      <div className="kicker">Live research</div>
      <h1 style={{ fontSize: 38, margin: "8px 0 10px" }}>Research an app</h1>
      <p style={{ color: "var(--ink-2)", maxWidth: 700, fontSize: 16.5 }}>
        Type an app name or website. The agent searches the provider&apos;s official documentation and
        drafts a guide in the same format as the library - with its sources listed and its doubts
        labelled. Works for apps outside the library.
      </p>

      <form
        style={{ display: "flex", gap: 10, marginTop: 22, maxWidth: 640 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) run(q.trim());
        }}
      >
        <input className="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Salesforce, Figma, calendly.com" />
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Researching..." : "Research it"}
        </button>
      </form>

      {loading && (
        <div className="panel panel-pad" style={{ marginTop: 32, maxWidth: 640 }}>
          <div className="kicker">The agent is working</div>
          <ol style={{ marginTop: 12, paddingLeft: 22, display: "grid", gap: 10 }}>
            {PHASES.map((p, i) => (
              <li key={i} style={{ color: i < phase ? "var(--ink-2)" : i === phase ? "var(--ink)" : "#b6ae9f", fontWeight: i === phase ? 600 : 400, fontSize: 15 }}>
                {p}
                {i < phase ? " - done" : i === phase ? "..." : ""}
              </li>
            ))}
          </ol>
          <p className="mono" style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 14 }}>
            THIS USUALLY TAKES 20-60 SECONDS
          </p>
        </div>
      )}

      {error && (
        <div className="note" style={{ marginTop: 32, maxWidth: 640 }}>
          <strong>Could not generate a guide.</strong>
          <p style={{ marginTop: 6 }}>{error.message}</p>
          {error.noKey && (
            <ol className="mono" style={{ fontSize: 13, marginTop: 10, paddingLeft: 20, display: "grid", gap: 6 }}>
              <li>GET A KEY: https://console.groq.com/keys (OR https://aistudio.google.com/apikey)</li>
              <li>ADD GROQ_API_KEY=YOUR_KEY (OR GEMINI_API_KEY=YOUR_KEY) TO .env.local</li>
              <li>RESTART npm run dev</li>
            </ol>
          )}
        </div>
      )}

      {result && result.outcome !== "guide" && (
        <div className="note" style={{ marginTop: 32, maxWidth: 700 }}>
          <strong>
            {result.outcome === "no_oauth"
              ? "No third-party OAuth found for this app."
              : result.outcome === "not_found"
              ? "The agent could not find a real product by that name."
              : "Not enough official documentation to write a guide."}
          </strong>
          <p style={{ marginTop: 6 }}>{result.explanation}</p>
          <p style={{ marginTop: 6, fontSize: 14 }}>
            No guide was written, on purpose. Check the spelling or try the product&apos;s website address.
          </p>
        </div>
      )}

      {result && result.outcome === "guide" && (
        <div style={{ marginTop: 40 }}>
          <GuideView
            guide={result.guide}
            sources={result.sources}
            generated={{ at: result.generatedAt, uncertain: result.guide.uncertain }}
          />
          <div style={{ marginTop: 20 }}>
            <button
              className="btn"
              onClick={() => {
                try {
                  sessionStorage.setItem("livePlanGuide", JSON.stringify(result.outcome === "guide" ? result.guide : null));
                } catch { /* ignore */ }
                router.push("/plan?src=live");
              }}
            >
              Make my plan from this guide
            </button>
          </div>
          <p className="mono" style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 28 }}>
            GENERATED BY {result.model.toUpperCase()} WITH LIVE WEB SEARCH. NOT SAVED - RE-RUN TO REGENERATE.
          </p>
        </div>
      )}
    </div>
  );
}

export default function GeneratePage() {
  return (
    <Suspense>
      <GenerateInner />
    </Suspense>
  );
}

"use client";
import { FormEvent, useState } from "react";

interface Source {
  title: string;
  url: string;
}

// Render the answer's minimal markdown (**bold**, `code`, line breaks) without a dependency.
function renderAnswer(text: string) {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((p, j) => {
      if (p.startsWith("**") && p.endsWith("**")) return <strong key={j}>{p.slice(2, -2)}</strong>;
      if (p.startsWith("`") && p.endsWith("`")) return <code key={j} className="mono" style={{ fontSize: 13 }}>{p.slice(1, -1)}</code>;
      return p;
    });
    return <div key={i} style={{ minHeight: line.trim() ? undefined : 10 }}>{parts}</div>;
  });
}

export default function HelpClient({ initialApp, initialContext }: { initialApp: string; initialContext: string }) {
  const [app, setApp] = useState(initialApp);
  const [confirmed, setConfirmed] = useState(Boolean(initialApp));
  const [question, setQuestion] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const [error, setError] = useState("");

  async function ask(e: FormEvent) {
    e.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    setError("");
    setAnswer("");
    setSources([]);
    try {
      const form = new FormData();
      form.set("app", app.trim());
      form.set("question", question.trim());
      if (confirmed && initialContext && app.trim().toLowerCase() === initialApp.toLowerCase()) {
        form.set("context", initialContext);
      }
      if (file) form.set("image", file);
      const res = await fetch("/api/help", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message || "The helper failed. Try again.");
      } else {
        setAnswer(json.answer || "");
        setSources(json.sources || []);
      }
    } catch {
      setError("Network error. Check the connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wrap" style={{ paddingTop: 48 }}>
      <div className="kicker">Setup helper</div>
      <h1 style={{ margin: "8px 0 10px" }}>Got stuck? We can help</h1>
      <p style={{ color: "var(--ink-2)", maxWidth: 700, fontSize: 16.5 }}>
        Ask a question about setting up your OAuth app, attach a screenshot of what you see, and the helper
        answers with the exact documentation links it relied on. If the docs do not say, it says so instead of guessing.
      </p>

      <form onSubmit={ask} style={{ marginTop: 26, maxWidth: 700, display: "grid", gap: 16 }}>
        <div className="panel panel-pad">
          <div className="kicker">Which app are you setting up?</div>
          <div style={{ display: "flex", gap: 10, marginTop: 10, alignItems: "center", flexWrap: "wrap" }}>
            <input
              className="q"
              style={{ flex: 1, minWidth: 220 }}
              value={app}
              onChange={(e) => {
                setApp(e.target.value);
                setConfirmed(false);
              }}
              onBlur={() => setConfirmed(app.trim().length > 0)}
              placeholder="e.g. Slack, GitHub, Figma"
            />
            {confirmed && <span className="chip verified">CONFIRMED</span>}
          </div>
          {initialApp && !confirmed && app.trim() !== initialApp && (
            <button
              type="button"
              className="mono"
              style={{ marginTop: 8, fontSize: 12, background: "none", border: "none", cursor: "pointer", color: "var(--green)" }}
              onClick={() => {
                setApp(initialApp);
                setConfirmed(true);
              }}
            >
              USE {initialApp.toUpperCase()} (THE GUIDE YOU WERE READING)
            </button>
          )}
        </div>

        <div className="panel panel-pad">
          <div className="kicker">Your question</div>
          <textarea
            className="q"
            style={{ marginTop: 10, minHeight: 110, resize: "vertical", width: "100%" }}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. Google rejected my verification video. What exactly do they need to see in it?"
          />
          <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <label className="mono" style={{ fontSize: 12, cursor: "pointer", color: "var(--green)" }}>
              {file ? `ATTACHED: ${file.name.toUpperCase()}` : "ATTACH A SCREENSHOT OR PDF (OPTIONAL)"}
              <input
                type="file"
                accept="image/*,application/pdf"
                style={{ display: "none" }}
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
            {file && (
              <button type="button" className="mono" style={{ fontSize: 12, background: "none", border: "none", cursor: "pointer", color: "var(--red)" }} onClick={() => setFile(null)}>
                REMOVE
              </button>
            )}
          </div>
          <button className="btn" type="submit" disabled={loading || !question.trim()} style={{ marginTop: 16 }}>
            {loading ? "Checking the docs..." : "Ask the helper"}
          </button>
        </div>
      </form>

      {error && (
        <div className="note" style={{ marginTop: 24, maxWidth: 700 }}>
          <strong>Could not answer.</strong>
          <p style={{ marginTop: 6 }}>{error}</p>
        </div>
      )}

      {answer && (
        <div className="panel panel-pad rise" style={{ marginTop: 28, maxWidth: 760 }}>
          <div className="kicker">The answer, with its sources</div>
          <div style={{ marginTop: 12, fontSize: 15.5, lineHeight: 1.65 }}>{renderAnswer(answer)}</div>
          {sources.length > 0 && (
            <div style={{ marginTop: 20, borderTop: "1px solid var(--line)", paddingTop: 14 }}>
              <div className="kicker">Pages it opened</div>
              <ul style={{ marginTop: 10, paddingLeft: 18, display: "grid", gap: 8 }}>
                {sources.map((s, i) => (
                  <li key={i}>
                    <a href={s.url} target="_blank" rel="noreferrer" className="mono" style={{ fontSize: 12.5 }}>
                      {s.title || s.url}
                    </a>
                  </li>
                ))}
              </ul>
              <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 12 }}>
                Check the load-bearing claims (review times, approval requirements) against these pages before you rely on the answer.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

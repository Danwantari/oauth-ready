import React from "react";
import { Meter, WaitScale, OwnerChip, StatusChip } from "./ui";
import { Guide, GeneratedGuide, Source, VerificationEntry } from "@/lib/types";

interface Props {
  guide: Guide | GeneratedGuide;
  sources?: Source[];
  verification?: { checkedAt: string; entries: VerificationEntry[] };
  composio?: { managed: "yes" | "no" | "partial"; note: string };
  generated?: { at: string; uncertain?: string[] };
  slug?: string;
}

function isGenerated(g: Guide | GeneratedGuide): g is GeneratedGuide {
  return (g as GeneratedGuide).uncertain !== undefined;
}

export default function GuideView({ guide, sources, verification, composio, generated }: Props) {
  const uncertain = isGenerated(guide) ? guide.uncertain : generated?.uncertain;
  return (
    <article>
      {generated && (
        <div className="note" style={{ marginBottom: 28 }}>
          <strong>Generated live by the research agent on {generated.at}.</strong> This guide has not been
          human-verified. Every source the agent used is listed at the bottom - check the load-bearing claims
          (review times, approval requirements) against them before you rely on this.
        </div>
      )}

      <div className="kicker">{guide.category}</div>
      <h1 style={{ fontSize: 40, margin: "6px 0 10px" }}>{guide.name}</h1>
      <p className="serif" style={{ fontSize: 19, color: "var(--ink-2)", maxWidth: 720, fontStyle: "italic" }}>
        {guide.tagline}
      </p>

      <div className="panel panel-pad" style={{ marginTop: 26, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
        <div>
          <div className="kicker">Effort</div>
          <div style={{ margin: "6px 0 4px" }}><Meter effort={guide.effort} /> <span className="mono" style={{ fontSize: 12, marginLeft: 6 }}>{guide.effort}/5</span></div>
          <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>{guide.effortNote}</div>
        </div>
        <div>
          <div className="kicker">Your work</div>
          <div style={{ fontSize: 16, margin: "6px 0 4px", fontWeight: 600 }}>{guide.yourWork}</div>
          <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>hands-on time</div>
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <div className="kicker">Waiting on the provider</div>
          <div style={{ fontSize: 14.5, margin: "4px 0 10px" }}>{guide.providerWait}</div>
          {"waitScore" in guide ? (
            <WaitScale score={(guide as Guide).waitScore} label={guide.providerWait} />
          ) : null}
        </div>
        <div style={{ gridColumn: "1 / -1", borderTop: "1px solid var(--line)", paddingTop: 14 }}>
          <span className="kicker">Approval: </span>
          <span style={{ fontSize: 14.5, fontWeight: 600 }}>{guide.approval}</span>
        </div>
      </div>

      <section style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 26 }}>The short version</h2>
        <ul style={{ marginTop: 12, paddingLeft: 22, display: "grid", gap: 10 }}>
          {guide.shortVersion.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      </section>

      <section style={{ marginTop: 44 }}>
        <h2 style={{ fontSize: 26 }}>The setup path</h2>
        <p style={{ color: "var(--ink-2)", fontSize: 14.5, marginTop: 6 }}>
          Each step is tagged with who can do it: an agent working for you, or you yourself.
        </p>
        <div style={{ marginTop: 8 }}>
          {guide.steps.map((s, i) => (
            <div className="step" key={i}>
              <div className="stepnum">{i + 1}</div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <strong style={{ fontSize: 16.5 }}>{s.title}</strong>
                  <OwnerChip owner={s.owner} />
                </div>
                <p style={{ marginTop: 6, color: "var(--ink-2)", fontSize: 15 }}>{s.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24, marginTop: 44 }}>
        <section className="panel panel-pad">
          <h2 style={{ fontSize: 21 }}>Before you start</h2>
          <ul style={{ marginTop: 10, paddingLeft: 20, display: "grid", gap: 8, fontSize: 15 }}>
            {guide.requirements.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </section>
        <section className="panel panel-pad">
          <h2 style={{ fontSize: 21 }}>Gotchas</h2>
          <ul style={{ marginTop: 10, paddingLeft: 20, display: "grid", gap: 8, fontSize: 15 }}>
            {guide.gotchas.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </section>
      </div>

      <section style={{ marginTop: 44 }}>
        <h2 style={{ fontSize: 26 }}>What an agent can do, and what stays with you</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24, marginTop: 14 }}>
          <div className="panel panel-pad" style={{ borderTop: "3px solid var(--blue)" }}>
            <div className="kicker" style={{ color: "var(--blue)" }}>Hand to an agent</div>
            <ul style={{ marginTop: 10, paddingLeft: 20, display: "grid", gap: 8, fontSize: 15 }}>
              {guide.agentCan.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
          <div className="panel panel-pad" style={{ borderTop: "3px solid var(--amber)" }}>
            <div className="kicker" style={{ color: "var(--amber)" }}>Keep for yourself</div>
            <ul style={{ marginTop: 10, paddingLeft: 20, display: "grid", gap: 8, fontSize: 15 }}>
              {guide.youMust.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section style={{ marginTop: 44 }}>
        <h2 style={{ fontSize: 26 }}>If you get stuck</h2>
        <div className="panel" style={{ marginTop: 14 }}>
          {guide.blockers.map((b, i) => (
            <div key={i} style={{ padding: "16px 24px", borderTop: i === 0 ? "none" : "1px solid var(--line)" }}>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{b.symptom}</div>
              <div style={{ color: "var(--ink-2)", fontSize: 14.5, marginTop: 4 }}>{b.fix}</div>
            </div>
          ))}
        </div>
      </section>

      {composio && (
        <section style={{ marginTop: 44 }}>
          <h2 style={{ fontSize: 26 }}>The Composio shortcut</h2>
          <div className={`note green`} style={{ marginTop: 12 }}>
            <span className="chip" style={{ marginRight: 8 }}>
              {composio.managed === "yes" ? "managed oauth available" : composio.managed === "partial" ? "partly managed" : "bring your own app"}
            </span>
            {composio.note}
          </div>
        </section>
      )}

      {verification && (
        <section style={{ marginTop: 44 }}>
          <h2 style={{ fontSize: 26 }}>Verification log</h2>
          <p style={{ color: "var(--ink-2)", fontSize: 14.5, marginTop: 6 }}>
            Every load-bearing claim in this guide, checked against official documentation on {verification.checkedAt}.
            Corrected means research changed what we first believed. Unverified means we say so.
          </p>
          <div className="panel" style={{ marginTop: 14 }}>
            {verification.entries.map((v, i) => (
              <div key={i} style={{ padding: "14px 24px", borderTop: i === 0 ? "none" : "1px solid var(--line)", display: "grid", gridTemplateColumns: "110px 1fr", gap: 14 }}>
                <div><StatusChip status={v.status} /></div>
                <div>
                  <div style={{ fontSize: 14.5 }}>{v.claim}</div>
                  {v.note && <div style={{ fontSize: 13.5, color: "var(--ink-2)", marginTop: 3 }}>{v.note}</div>}
                  {v.source && (
                    <a className="mono" style={{ fontSize: 12 }} href={v.source} target="_blank" rel="noreferrer">
                      {v.source.replace(/^https?:\/\//, "").slice(0, 80)}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {uncertain && uncertain.length > 0 && (
        <section style={{ marginTop: 44 }}>
          <h2 style={{ fontSize: 22 }}>What the agent was not sure about</h2>
          <ul style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 8, fontSize: 15 }}>
            {uncertain.map((u, i) => <li key={i}>{u}</li>)}
          </ul>
        </section>
      )}

      {sources && sources.length > 0 && (
        <section style={{ marginTop: 44 }}>
          <h2 style={{ fontSize: 22 }}>Sources</h2>
          <ul style={{ marginTop: 10, display: "grid", gap: 8, fontSize: 15, paddingLeft: 0, listStyle: "none" }}>
            {sources.map((s, i) => (
              <li key={i}>
                <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
                <span className="mono" style={{ fontSize: 12, color: "var(--ink-2)", marginLeft: 8 }}>{s.url.replace(/^https?:\/\//, "").slice(0, 70)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

import React from "react";
import { Meter, WaitScale, OwnerChip, StatusChip, ConfChip } from "./ui";
import { Guide, GeneratedGuide, Source, VerificationEntry, Evidence, Probe } from "@/lib/types";

interface Props {
  guide: Guide | GeneratedGuide;
  sources?: Source[];
  verification?: { checkedAt: string; entries: VerificationEntry[] };
  composio?: { managed: "yes" | "no" | "partial"; note: string };
  generated?: { at: string; uncertain?: string[] };
  slug?: string;
  planHref?: string;
}

function isGenerated(g: Guide | GeneratedGuide): g is GeneratedGuide {
  return (g as GeneratedGuide).uncertain !== undefined;
}

export default function GuideView({ guide, sources, verification, composio, generated, planHref }: Props) {
  const uncertain = isGenerated(guide) ? guide.uncertain : generated?.uncertain;
  const claims = isGenerated(guide) ? guide.claims : undefined;
  const probes: Probe[] | undefined = isGenerated(guide) ? undefined : (guide as Guide).probes;
  const evidence: Evidence | undefined = isGenerated(guide)
    ? {
        tested: ["Nothing was tested. This guide was written by an agent from web search results."],
        sourced: (guide.claims || []).filter((c) => c.confidence === "docs").map((c) => c.claim),
        uncertain: [...(guide.uncertain || []), ...(guide.claims || []).filter((c) => c.confidence === "unsure").map((c) => c.claim)],
      }
    : (guide as Guide).evidence;
  return (
    <article>
      {generated && (
        <div className="note" style={{ marginBottom: 28 }}>
          <strong>Generated live by the research agent on {generated.at}.</strong> This guide has not been
          human-verified. Every source the agent used is listed at the bottom, and each claim carries a confidence tag. Check the load-bearing claims
          (review times, approval requirements) against the links before you rely on this.
        </div>
      )}

      <div className="kicker">{guide.category}</div>
      <h1 className="rise" style={{ margin: "6px 0 10px" }}>{guide.name}</h1>
      <p className="serif" style={{ fontSize: 19, color: "var(--ink-2)", maxWidth: 720, fontStyle: "italic" }}>
        {guide.tagline}
      </p>

      <div className="panel panel-pad rise" style={{ marginTop: 26, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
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
        <div style={{ gridColumn: "1 / -1", fontSize: 13.5, color: "var(--ink-2)" }}>
          <span className="chip learned" style={{ marginRight: 8 }}>{guide.timeBasis.label}</span>
          Time figures are what the source says, never a promise.{" "}
          {guide.timeBasis.note && <>{guide.timeBasis.note} </>}
          {guide.timeBasis.url && (
            <a className="mono" style={{ fontSize: 12 }} href={guide.timeBasis.url} target="_blank" rel="noreferrer">
              {guide.timeBasis.url.replace(/^https?:\/\//, "").slice(0, 70)}
            </a>
          )}
        </div>
        {planHref && (
          <div style={{ gridColumn: "1 / -1", borderTop: "1px solid var(--line)", paddingTop: 14 }}>
            <a className="btn" href={planHref}>Make my plan</a>
            <span style={{ fontSize: 13.5, color: "var(--ink-2)", marginLeft: 12 }}>
              Answer 3 questions, get the smallest permissions, whether you need review, and drafts of the submission materials.
            </span>
          </div>
        )}
        <div style={{ gridColumn: "1 / -1", borderTop: "1px solid var(--line)", paddingTop: 14 }}>
          <a className="btn ghost" href={`/help?app=${encodeURIComponent(guide.name)}`}>Got stuck? We can help</a>
          <span style={{ fontSize: 13.5, color: "var(--ink-2)", marginLeft: 12 }}>
            Ask a question about {guide.name}, attach a screenshot of what you see, and the helper answers with the doc links it used.
          </span>
        </div>
      </div>

      <section className="rise d1" style={{ marginTop: 40 }}>
        <h2 className="h2">The short version</h2>
        <ul style={{ marginTop: 12, paddingLeft: 22, display: "grid", gap: 10 }}>
          {guide.shortVersion.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      </section>

      {evidence && (
        <section className="panel panel-pad rise d2" style={{ marginTop: 32 }}>
          <h2 className="h2" style={{ fontSize: 20 }}>What was tested, what is sourced, what is uncertain</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20, marginTop: 12 }}>
            <div><div className="kicker">Tested</div><ul style={{ marginTop: 8, paddingLeft: 18, display: "grid", gap: 6, fontSize: 14 }}>{evidence.tested.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
            <div><div className="kicker">Sourced</div><ul style={{ marginTop: 8, paddingLeft: 18, display: "grid", gap: 6, fontSize: 14 }}>{evidence.sourced.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
            <div><div className="kicker" style={{ color: "var(--red)" }}>Uncertain</div><ul style={{ marginTop: 8, paddingLeft: 18, display: "grid", gap: 6, fontSize: 14 }}>{evidence.uncertain.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
          </div>
        </section>
      )}

      <section className="rise d2" style={{ marginTop: 44 }}>
        <h2 className="h2">What to do, and when</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, marginTop: 14 }}>
          <div className="panel panel-pad" style={{ borderTop: "3px solid var(--green)" }}>
            <div className="kicker" style={{ color: "var(--green)" }}>Do now</div>
            <ul style={{ marginTop: 10, paddingLeft: 18, display: "grid", gap: 8, fontSize: 14.5 }}>{guide.phases.now.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
          <div className="panel panel-pad" style={{ borderTop: "3px solid var(--blue)" }}>
            <div className="kicker" style={{ color: "var(--blue)" }}>Do after something happens</div>
            <div style={{ marginTop: 10, display: "grid", gap: 12, fontSize: 14.5 }}>
              {guide.phases.after.map((a, i) => (
                <div key={i}><strong style={{ fontSize: 13.5 }}>{a.when}</strong><ul style={{ marginTop: 4, paddingLeft: 18 }}>{a.items.map((t, j) => <li key={j}>{t}</li>)}</ul></div>
              ))}
            </div>
          </div>
          <div className="panel panel-pad" style={{ borderTop: "3px solid var(--amber)" }}>
            <div className="kicker" style={{ color: "var(--amber)" }}>Do while waiting</div>
            <ul style={{ marginTop: 10, paddingLeft: 18, display: "grid", gap: 8, fontSize: 14.5 }}>{guide.phases.whileWaiting.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="rise d3" style={{ marginTop: 44 }}>
        <h2 className="h2">The setup path</h2>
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
                {s.url && (
                  <a className="mono" style={{ fontSize: 12, display: "inline-block", marginTop: 6 }} href={s.url} target="_blank" rel="noreferrer">
                    Open this page: {s.url.replace(/^https?:\/\//, "").slice(0, 60)}
                  </a>
                )}
                {s.stuck && (
                  <p style={{ marginTop: 6, fontSize: 13.5, color: "var(--ink-2)" }}>
                    <strong>Stuck here?</strong> {s.stuck}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24, marginTop: 44 }}>
        <section className="panel panel-pad">
          <h2 className="h2" style={{ fontSize: 20 }}>Before you start</h2>
          <ul style={{ marginTop: 10, paddingLeft: 20, display: "grid", gap: 8, fontSize: 15 }}>
            {guide.requirements.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </section>
        <section className="panel panel-pad">
          <h2 className="h2" style={{ fontSize: 20 }}>Gotchas</h2>
          <ul style={{ marginTop: 10, paddingLeft: 20, display: "grid", gap: 8, fontSize: 15 }}>
            {guide.gotchas.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </section>
      </div>

      <section style={{ marginTop: 44 }}>
        <h2 className="h2">What an agent can do, and what stays with you</h2>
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
        <h2 className="h2">If you get stuck</h2>
        <div className="panel" style={{ marginTop: 14 }}>
          {guide.blockers.map((b, i) => (
            <div key={i} style={{ padding: "16px 24px", borderTop: i === 0 ? "none" : "1px solid var(--line)" }}>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{b.symptom}</div>
              <div style={{ color: "var(--ink-2)", fontSize: 14.5, marginTop: 4 }}>{b.fix}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 44 }}>
        <h2 className="h2">If you later change your mind</h2>
        <p style={{ color: "var(--ink-2)", fontSize: 14.5, marginTop: 6 }}>
          Common changes and what they cost. These are common patterns, each tagged with where it comes from.
        </p>
        <div className="panel" style={{ marginTop: 14 }}>
          {guide.later.map((l, i) => (
            <div key={i} style={{ padding: "14px 24px", borderTop: i === 0 ? "none" : "1px solid var(--line)", display: "grid", gridTemplateColumns: "150px 1fr", gap: 14 }}>
              <div><ConfChip c={l.confidence} /></div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{l.change}</div>
                <div style={{ color: "var(--ink-2)", fontSize: 14.5, marginTop: 3 }}>{l.cost}</div>
                {l.source && <a className="mono" style={{ fontSize: 12 }} href={l.source} target="_blank" rel="noreferrer">{l.source.replace(/^https?:\/\//, "").slice(0, 80)}</a>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {composio && (
        <section style={{ marginTop: 44 }}>
          <h2 className="h2">The Composio shortcut</h2>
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
          <h2 className="h2">Verification log</h2>
          <p style={{ color: "var(--ink-2)", fontSize: 14.5, marginTop: 6 }}>
            Every load-bearing claim in this guide, checked against official documentation on {verification.checkedAt}.
            Corrected means research changed what we first believed. Unverified means we say so.
          </p>
          <div className="panel" style={{ marginTop: 14 }}>
            {verification.entries.map((v, i) => (
              <div key={i} style={{ padding: "14px 24px", borderTop: i === 0 ? "none" : "1px solid var(--line)", display: "grid", gridTemplateColumns: "150px 1fr", gap: 14 }}>
                <div style={{ display: "grid", gap: 6, justifyItems: "start" }}><StatusChip status={v.status} /><ConfChip c={v.status === "unverified" ? "unsure" : "docs"} /></div>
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

      {claims && claims.length > 0 && (
        <section style={{ marginTop: 44 }}>
          <h2 className="h2">Claims and where they come from</h2>
          <div className="panel" style={{ marginTop: 14 }}>
            {claims.map((c, i) => (
              <div key={i} style={{ padding: "14px 24px", borderTop: i === 0 ? "none" : "1px solid var(--line)", display: "grid", gridTemplateColumns: "150px 1fr", gap: 14 }}>
                <div><ConfChip c={c.confidence} /></div>
                <div>
                  <div style={{ fontSize: 14.5 }}>{c.claim}</div>
                  {c.source && <a className="mono" style={{ fontSize: 12 }} href={c.source} target="_blank" rel="noreferrer">{c.source.replace(/^https?:\/\//, "").slice(0, 80)}</a>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {probes && probes.length > 0 && (
        <section style={{ marginTop: 44 }}>
          <h2 className="h2">Tested: dummy-client probes</h2>
          <p style={{ color: "var(--ink-2)", fontSize: 14.5, marginTop: 6 }}>
            We sent requests with made-up credentials to the provider&apos;s public OAuth endpoints (no account, no real client) on 4 December 2026. Rerun them with scripts/probe.sh.
          </p>
          <div className="panel" style={{ marginTop: 14 }}>
            {probes.map((p, i) => (
              <div key={i} style={{ padding: "14px 24px", borderTop: i === 0 ? "none" : "1px solid var(--line)", fontSize: 14.5 }}>
                <div style={{ fontWeight: 600 }}>{p.label}</div>
                <div className="mono" style={{ fontSize: 12, marginTop: 4 }}>{p.request}</div>
                <div className="mono" style={{ fontSize: 12, marginTop: 2 }}>-&gt; {p.observed}</div>
                <div style={{ marginTop: 6 }}><strong>Shows:</strong> {p.shows}</div>
                <div style={{ color: "var(--ink-2)" }}><strong>Does not show:</strong> {p.doesNotShow}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {uncertain && uncertain.length > 0 && (
        <section style={{ marginTop: 44 }}>
          <h2 className="h2" style={{ fontSize: 21 }}>What the agent was not sure about</h2>
          <ul style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 8, fontSize: 15 }}>
            {uncertain.map((u, i) => <li key={i}>{u}</li>)}
          </ul>
        </section>
      )}

      {sources && sources.length > 0 && (
        <section style={{ marginTop: 44 }}>
          <h2 className="h2" style={{ fontSize: 21 }}>Sources</h2>
          <ul style={{ marginTop: 10, display: "grid", gap: 8, fontSize: 15, paddingLeft: 0, listStyle: "none" }}>
            {sources.map((s, i) => (
              <li key={i}>
                {!generated && <><ConfChip c={s.confidence || "docs"} />{" "}</>}<a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
                <span className="mono" style={{ fontSize: 12, color: "var(--ink-2)", marginLeft: 8 }}>{s.url.replace(/^https?:\/\//, "").slice(0, 70)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

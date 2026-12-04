import Link from "next/link";
import { guides } from "@/lib/guides";
import { Meter, WaitScale } from "@/components/ui";
import SearchPanel from "@/components/SearchPanel";

export default function Home() {
  return (
    <div className="wrap">
      <section style={{ padding: "64px 0 40px", maxWidth: 780 }}>
        <div className="kicker">For developers and agent builders</div>
        <h1 style={{ fontSize: 46, margin: "12px 0 16px" }}>
          Will connecting this app take an hour or a month?
        </h1>
        <p style={{ fontSize: 18.5, color: "var(--ink-2)", maxWidth: 700 }}>
          Before your users can connect an app, you often have to create an OAuth app with the provider
          and get it approved. These guides tell you how hard that is, how long the wait really is,
          what can block you, and which parts an agent can do for you.
        </p>
        <SearchPanel />
      </section>

      <section style={{ marginTop: 28 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
          <h2 style={{ fontSize: 26 }}>The library, side by side</h2>
          <span className="mono" style={{ fontSize: 12, color: "var(--ink-2)" }}>ALL CLAIMS CHECKED AGAINST OFFICIAL DOCS, 4 DEC 2026</span>
        </div>
        <div className="panel" style={{ marginTop: 14, overflowX: "auto" }}>
          <table className="cmp">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Effort</th>
                <th>Your work</th>
                <th>Waiting on the provider</th>
                <th>Approval</th>
              </tr>
            </thead>
            <tbody>
              {guides.map((g) => (
                <tr key={g.slug}>
                  <td>
                    <Link href={`/guide/${g.slug}`} style={{ fontWeight: 600, fontSize: 15.5, color: "var(--ink)" }}>{g.name}</Link>
                    <div className="mono" style={{ fontSize: 11.5, color: "var(--ink-2)" }}>{g.category.toUpperCase()}</div>
                  </td>
                  <td><Meter effort={g.effort} /></td>
                  <td style={{ fontSize: 14 }}>{g.yourWork}</td>
                  <td style={{ fontSize: 14, maxWidth: 320 }}>{g.providerWait}</td>
                  <td style={{ fontSize: 14 }}>{g.approval}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section style={{ marginTop: 44 }}>
        <h2 style={{ fontSize: 22 }}>The same five apps on one wait-scale</h2>
        <p style={{ color: "var(--ink-2)", fontSize: 14.5, marginTop: 4 }}>
          Same job - let users connect an app - wildly different waiting.
        </p>
        <div className="panel panel-pad" style={{ marginTop: 14, display: "grid", gap: 26 }}>
          {guides.map((g) => (
            <div key={g.slug} style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 16, alignItems: "center" }}>
              <Link href={`/guide/${g.slug}`} style={{ fontWeight: 600, color: "var(--ink)", fontSize: 15 }}>{g.name}</Link>
              <WaitScale score={g.waitScore} label={g.providerWait} />
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 52 }}>
        <h2 style={{ fontSize: 26 }}>The guides</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 18, marginTop: 16 }}>
          {guides.map((g) => (
            <Link key={g.slug} href={`/guide/${g.slug}`} className="panel panel-pad card-hover" style={{ textDecoration: "none", color: "var(--ink)", display: "block" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="kicker">{g.category}</span>
                <Meter effort={g.effort} />
              </div>
              <h3 style={{ fontSize: 24, margin: "8px 0 6px" }}>{g.name}</h3>
              <p style={{ fontSize: 14.5, color: "var(--ink-2)" }}>{g.tagline}</p>
              <div className="mono" style={{ fontSize: 11.5, color: "var(--ink-2)", marginTop: 14, borderTop: "1px solid var(--line)", paddingTop: 10 }}>
                YOU: {g.yourWork.toUpperCase()}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="panel panel-pad" style={{ marginTop: 52, background: "var(--paper-2)" }}>
        <div className="kicker">How these guides are made</div>
        <p style={{ marginTop: 8, fontSize: 15.5, maxWidth: 760 }}>
          Each guide is researched against the provider&apos;s official documentation, every load-bearing claim
          carries a source and a check date, corrections found along the way are logged, and anything we could
          not confirm is marked unverified instead of guessed.{" "}
          <Link href="/method">Read the method</Link>, or <Link href="/generate">have the agent research an app live</Link>.
        </p>
      </section>
    </div>
  );
}

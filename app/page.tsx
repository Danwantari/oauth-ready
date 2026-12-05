import Link from "next/link";
import { guides } from "@/lib/guides";
import { Meter } from "@/components/ui";

const BAR_COLORS = ["#1e7a4c", "#7fae5a", "#e0b34e", "#d98a3d", "#c2452d"];
function barColor(score: number) {
  if (score < 20) return BAR_COLORS[0];
  if (score < 45) return BAR_COLORS[1];
  if (score < 65) return BAR_COLORS[2];
  if (score < 85) return BAR_COLORS[3];
  return BAR_COLORS[4];
}

export default function Home() {
  const fastest = guides.reduce((a, b) => (a.waitScore < b.waitScore ? a : b));
  const slowest = guides.reduce((a, b) => (a.waitScore > b.waitScore ? a : b));
  return (
    <div className="wrap">
      <section className="hero">
        <span className="badge">OAuth app approval, timed</span>
        <h1>
          Will connecting this app take <em>an hour</em> or <em>a month?</em>
        </h1>
        <p className="lede">
          Most OAuth work takes an afternoon. The wait is the provider&apos;s app review, and it can run
          weeks. Five providers below, timed from their own docs. Then a plan for your app and your scopes.
        </p>
      </section>

      <section className="stat-grid rise" style={{ marginTop: 26 }}>
        <div className="stat">
          <div className="k">Providers timed</div>
          <div className="v">{guides.length}</div>
          <div className="s">varied setup challenges</div>
        </div>
        <div className="stat">
          <div className="k">Fastest setup</div>
          <div className="v">{fastest.name}</div>
          <div className="s">no review at any point</div>
        </div>
        <div className="stat">
          <div className="k">Longest queue</div>
          <div className="v">{slowest.name}</div>
          <div className="s">up to 10 weeks of review for a new app</div>
        </div>
        <div className="stat">
          <div className="k">Every figure</div>
          <div className="v">From docs</div>
          <div className="s">checked 4 December 2026</div>
        </div>
      </section>

      <section className="searchcard rise" style={{ marginTop: 14, animationDelay: "0.08s" }}>
        <form action="/generate" method="get" className="searchbar">
          <input
            className="q"
            name="q"
            placeholder="Salesforce, Figma, calendly.com - research any app with OAuth"
            aria-label="App to research"
          />
          <button className="btn" type="submit">
            Research it
          </button>
        </form>
        <p className="hint" style={{ margin: "10px 4px 0" }}>
          Live research writes a guide for apps outside the library, from the provider&apos;s docs, and labels
          what it could not verify.
        </p>
      </section>

      <section className="panel panel-pad rise" style={{ marginTop: 26, animationDelay: "0.14s" }}>
        <div className="kicker">The pattern behind the numbers</div>
        <h2 className="h2" style={{ marginTop: 6 }}>Your work shrinks, the queue grows</h2>
        <p className="hint" style={{ maxWidth: 660 }}>
          Where each provider lands on the wait scale, from their own review docs. Minutes means you ship the
          same afternoon; months means partner programmes with no guarantee.
        </p>
        <div className="chart">
          {guides.map((g, i) => (
            <div className="col" key={g.slug}>
              <span className="mono" style={{ fontSize: 11, color: "var(--ink-2)" }}>
                {g.waitScore < 20 ? "minutes" : g.waitScore < 45 ? "days" : g.waitScore < 65 ? "days+" : g.waitScore < 85 ? "weeks" : "months"}
              </span>
              <div
                className="bar"
                style={{ height: `${Math.max(8, g.waitScore * 1.5)}px`, background: barColor(g.waitScore), animationDelay: `${0.15 + i * 0.09}s` }}
                title={`${g.name}: ${g.providerWait}`}
              />
              <Link href={`/guide/${g.slug}`} style={{ fontSize: 13, fontWeight: 600, textDecoration: "none", color: "var(--ink)" }}>
                {g.name}
              </Link>
            </div>
          ))}
        </div>
        <div className="waitscale-legend">MINUTES / HOURS / DAYS / WEEKS / MONTHS - AS STATED IN EACH PROVIDER&apos;S OWN REVIEW DOCS</div>
      </section>

      <section id="library" style={{ marginTop: 40 }}>
        <div className="kicker">The library</div>
        <h2 className="h2" style={{ margin: "6px 0 4px" }}>Five providers, in order of pain</h2>
        <p className="hint" style={{ marginBottom: 18 }}>
          Effort is your hands-on work out of 5. The wait is the provider&apos;s review clock, stated in their
          own docs. Pick yours.
        </p>
        <div className="libgrid">
          {guides.map((g, i) => (
            <Link className="libcard rise" href={`/guide/${g.slug}`} key={g.slug} style={{ animationDelay: `${0.05 * i}s` }}>
              <div className="top">
                <span className="name">{g.name}</span>
                <span className="cat">{g.category}</span>
              </div>
              <div style={{ marginTop: 8 }}>
                <Meter effort={g.effort} /> <span className="mono" style={{ fontSize: 11.5, color: "var(--ink-3)", marginLeft: 6 }}>{g.effort}/5 effort</span>
              </div>
              <div className="wait">{g.providerWait}</div>
              <div className="go">Read the guide -&gt;</div>
            </Link>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 30, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 14 }}>
        <div className="note green">
          <strong>Read one before you build.</strong> If your app is in the library, its guide tells you the
          order to do things in, so the review clock starts while you write code.
        </div>
        <div className="note">
          <strong>The numbers are not promises.</strong> Review times slip. Each guide says who stated each
          figure, and the verification log at the bottom shows what we could not confirm.
        </div>
      </section>

      <p className="smallprint" style={{ marginTop: 48 }}>
        FIGURES FROM OFFICIAL DOCS, RETRIEVED 4 DECEMBER 2026. LINKS ON EACH GUIDE PAGE. PROBES USED MADE-UP
        CREDENTIALS ONLY AND CREATED NO ACCOUNTS.
      </p>
    </div>
  );
}

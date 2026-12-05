import Link from "next/link";
import { guides } from "@/lib/guides";
import { Meter, WaitScale } from "@/components/ui";

export default function Home() {
  return (
    <div className="wrap">
      <section className="cover">
        <div>
          <div className="kicker">A field guide to OAuth app approval</div>
          <h1>
            Will connecting this app take <em>an hour</em> or <em>a month?</em>
          </h1>
          <p className="lede">
            Most OAuth work takes an afternoon. The wait is the provider&apos;s app review, and it can run
            weeks. Five providers below, timed from their own docs: what to file, what to skip, what to do
            while you wait. Then a plan for your app and your scopes.
          </p>
          <form action="/generate" method="get" className="searchbar">
            <input
              className="q"
              name="q"
              placeholder="Salesforce, Figma, calendly.com... any app with OAuth"
              aria-label="App to research"
            />
            <button className="btn" type="submit">
              Research it
            </button>
          </form>
          <p className="hint" style={{ marginTop: 12, maxWidth: 640 }}>
            Live research writes a guide for apps outside the library, from the provider&apos;s docs, and
            labels what it could not verify. It says so when it gives up instead of inventing one.
          </p>
        </div>
        <aside className="cover-meta">
          <div className="cm-row">
            <span className="kicker">Field guide</span>
            <b>No. 01 - OAuth app approval</b>
          </div>
          <div className="cm-row">
            <span className="kicker">Contents</span>
            <b>5 providers, timed</b>
          </div>
          <div className="cm-row">
            <span className="kicker">Checked</span>
            <b>4 December 2026</b>
          </div>
          <div className="cm-row">
            <span className="kicker">Sourcing</span>
            <b>Official docs, tested probes</b>
          </div>
        </aside>
      </section>

      <section id="library" style={{ marginTop: 56 }}>
        <div className="kicker">The library</div>
        <h2 className="h2" style={{ border: "none", paddingTop: 8, marginBottom: 6 }}>Five providers, in order of pain</h2>
        <p className="hint" style={{ marginBottom: 18 }}>
          Effort is your hands-on work out of 5. The wait is the provider&apos;s review clock, stated in their
          own docs. Pick yours.
        </p>
        <div className="idx">
          {guides.map((g, i) => (
            <Link className="idx-row" href={`/guide/${g.slug}`} key={g.slug}>
              <span className="idx-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="idx-name">{g.name}</span>
              <span className="idx-cat">{g.category}</span>
              <span className="idx-dots" />
              <span className="idx-wait">
                <Meter effort={g.effort} /> {g.providerWait}
              </span>
              <span className="idx-arrow">-&gt;</span>
            </Link>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 56 }}>
        <div className="kicker">The pattern behind the numbers</div>
        <h2 className="h2" style={{ border: "none", paddingTop: 8 }}>Your work shrinks, the queue grows</h2>
        <p className="hint" style={{ maxWidth: 700, marginBottom: 4 }}>
          Where each provider lands on the wait scale, from their own review docs. A solo developer on
          GitHub ships the same afternoon. The same person on LinkedIn waits weeks for scopes that still
          will not cover an agent&apos;s needs.
        </p>
        <div className="panel panel-pad" style={{ marginTop: 14 }}>
          {guides.map((g) => (
            <div key={g.slug} style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
                <Link href={`/guide/${g.slug}`} style={{ fontWeight: 600, fontSize: 15.5, textDecoration: "none", color: "var(--ink)" }}>
                  {g.name}
                </Link>
                <span className="hint">{g.providerWait}</span>
              </div>
              <WaitScale score={g.waitScore} label={g.providerWait} />
            </div>
          ))}
          <div className="waitscale-legend">
            INSTANT / HOURS / DAYS / WEEKS / MONTHS - AS STATED IN EACH PROVIDER&apos;S OWN REVIEW DOCS
          </div>
        </div>
      </section>

      <section style={{ marginTop: 56, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <div className="note green">
          <strong>Read one before you build.</strong> If your app is in the library, its guide tells you the
          order to do things in, so the review clock starts while you write code.
        </div>
        <div className="note">
          <strong>The numbers are not promises.</strong> Review times slip. Each guide says who stated each
          figure, and the verification log at the bottom shows what we could not confirm.
        </div>
      </section>

      <p className="smallprint" style={{ marginTop: 60 }}>
        FIGURES FROM OFFICIAL DOCS, RETRIEVED 4 DECEMBER 2026. LINKS ON EACH GUIDE PAGE. PROBES USED MADE-UP
        CREDENTIALS ONLY AND CREATED NO ACCOUNTS.
      </p>
    </div>
  );
}

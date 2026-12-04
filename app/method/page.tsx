export const metadata = { title: "How guides are made - OAuth Ready" };

export default function MethodPage() {
  return (
    <div className="wrap" style={{ paddingTop: 48, maxWidth: 820 }}>
      <div className="kicker">Method</div>
      <h1 style={{ fontSize: 38, margin: "8px 0 18px" }}>How these guides are made</h1>

      <section>
        <h2 style={{ fontSize: 24, marginTop: 28 }}>Who this is for, and when</h2>
        <p style={{ marginTop: 8 }}>
          <strong>Developers building AI agents</strong> that need their users to connect apps like Slack, Google or Notion.
        </p>
        <p style={{ marginTop: 8 }}>Two moments when they need this:</p>
        <ol style={{ marginTop: 6, paddingLeft: 22, display: "grid", gap: 6 }}>
          <li><strong>Before building.</strong> &quot;Will this provider slow my launch?&quot;</li>
          <li><strong>When plans change.</strong> A new scope, a public launch, a new provider or a move to a listed app. &quot;What does this change cost me?&quot;</li>
        </ol>
        <p style={{ marginTop: 10 }}>Three questions every guide answers up front:</p>
        <ol style={{ marginTop: 6, paddingLeft: 22, display: "grid", gap: 6 }}>
          <li><strong>Does it need review?</strong> The approval line and the effort meter.</li>
          <li><strong>How long?</strong> Your hands-on time and the provider wait, each labelled with who states the figure.</li>
          <li><strong>What do I do meanwhile?</strong> The Do now, Do after and Do while waiting panels.</li>
        </ol>
        <p style={{ marginTop: 10 }}>
          <strong>The metric we would watch:</strong> the share of developers who know the review time and the auth path
          (managed app or their own) before they start building. We have no usage data yet, so this is the goal, not a result.
        </p>
      </section>

      <section>
        <h2 style={{ fontSize: 24, marginTop: 36 }}>The question we set out to answer</h2>
        <p style={{ marginTop: 8 }}>
          A developer building an AI agent wants their users to connect an app. Before launch, they may need
          to create an OAuth app with that provider and get it approved. Today that means piecing together
          documentation and emailing providers, with no way to tell whether setup takes an hour or involves
          weeks of waiting. These guides exist to answer one question before you commit: <em>what am I actually
          signing up for?</em>
        </p>
      </section>

      <section>
        <h2 style={{ fontSize: 24, marginTop: 36 }}>Three layers people mix up</h2>
        <ol style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 10 }}>
          <li><strong>The provider OAuth app.</strong> A registration you create inside Slack, GitHub, Google and so on. It holds a client ID and secret, a redirect URL and the permissions (scopes) you ask for. The provider may review it. This is the thing these guides are about.</li>
          <li><strong>The developer&apos;s integration.</strong> Your agent product, which uses that OAuth app to send users to the provider and to store and use the tokens it gets back.</li>
          <li><strong>The users&apos; connections.</strong> Each end user clicking Allow on the provider&apos;s consent screen. One OAuth app, many connections. The consent screen shows the OAuth app&apos;s name and review status, so an unreviewed app shows warnings to every user.</li>
        </ol>
        <p style={{ marginTop: 10 }}>
          The wait for approval sits at layer one but is felt at layer three: users cannot connect cleanly until the provider app is ready.
        </p>
      </section>

      <section>
        <h2 style={{ fontSize: 24, marginTop: 36 }}>Where we started: the managed OAuth app directory</h2>
        <p style={{ marginTop: 8 }}>
          Composio runs managed OAuth apps for many providers, so for those a developer can skip creating
          their own. We read the directory and then each toolkit page (checked 4 Dec 2026). What we learned:
        </p>
        <ul style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 10 }}>
          <li>Managed OAuth is available for all five of our providers: GitHub, Slack, Notion, Google (Gmail, Calendar, Drive) and LinkedIn. So the best advice for an agent builder is often &quot;use a managed app first, bring your own later&quot;.</li>
          <li>Bring-your-own still matters: when you want your own name on the consent screen, your own scopes, your own rate limits, or when the user asks for it. Then everything in the guide applies.</li>
          <li>The directory summary page was incomplete. It did not list GitHub or Gmail, but the toolkit pages do. We first got this wrong and corrected it in the verification log.</li>
        </ul>
      </section>

      <section>
        <h2 style={{ fontSize: 24, marginTop: 36 }}>What this does and does not solve</h2>
        <ul style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 10 }}>
          <li><strong>Solves:</strong> knowing the effort and wait before you start, what to do next, which scopes trigger review, and which steps an agent can take.</li>
          <li><strong>Partly:</strong> deciding managed vs your own app, redirect URI mistakes, and apps outside the library (the live agent drafts, a human should check).</li>
          <li><strong>Does not:</strong> do the registration or submission for you, prepare review material, or handle token refresh and per-user connections after launch.</li>
        </ul>
      </section>

      <section>
        <h2 style={{ fontSize: 24, marginTop: 36 }}>Product decisions, and what we chose not to build</h2>
        <ul style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 10 }}>
          <li><strong>Decision: effort and wait are shown separately.</strong> Hands-on time and provider wait are different things, and the second is the one that surprises people.</li>
          <li><strong>Decision: every step is tagged agent, you or shared.</strong> That answers &quot;what can an agent do and where do I take over&quot; directly.</li>
          <li><strong>Decision: evidence is visible.</strong> Each guide has a verification log, and generated guides say what the agent was unsure about.</li>
          <li><strong>Decision: five varied apps over fifty shallow ones.</strong> The brief says a few varied apps are enough, and depth shows judgment.</li>
          <li><strong>Not built: weekly reminder emails</strong> that tell a developer their guide changed or their review is due. Useful as a next step, but it needs accounts and a mail service, and it does not help prove the guidance is right.</li>
          <li><strong>Not built: accounts and saved guides.</strong> Guides open by link with no sign-up. Saving needs a database and login for little gain in a first version.</li>
          <li><strong>Not built: all 100 guides.</strong> The brief says a few varied apps are enough. Five with their sources checked beat 100 unchecked ones.</li>
          <li><strong>Not built: real OAuth app submissions.</strong> They need personal accounts, real products and credentials. We say so instead of faking it. What we did instead: dummy-client probes of the public endpoints, labelled with what they do and do not show.</li>
          <li><strong>Not built: auto-published generated guides.</strong> They stay labelled drafts until a human checks the key claims.</li>
        </ul>
      </section>

      <section>
        <h2 style={{ fontSize: 24, marginTop: 36 }}>Why these five apps</h2>
        <p style={{ marginTop: 8 }}>
          The long-term goal is a library of 100 OAuth apps. For this take-home we picked five that span the
          whole difficulty spectrum, because the spectrum is the product:
        </p>
        <ul style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 10 }}>
          <li><strong>GitHub</strong> - the floor. No approval exists at all. Proof that some integrations really are an afternoon.</li>
          <li><strong>Notion</strong> - OAuth works instantly; the only review is an optional marketplace listing. Teaches the difference between <em>working</em> and <em>listed</em>.</li>
          <li><strong>LinkedIn</strong> - three permissions are self-serve; everything valuable is partner-gated. Teaches that approval can be about <em>which scopes</em>, not the app itself.</li>
          <li><strong>Google</strong> - layered reviews: automated brand check, manual sensitive-scope review with a demo video, security assessment for restricted scopes. The process-heavy middle.</li>
          <li><strong>Slack</strong> - the ceiling. Instant for your own workspace, up to ten weeks of functional review to be listed publicly, plus a 10-active-workspace prerequisite.</li>
        </ul>
        <p style={{ marginTop: 10 }}>
          A developer who understands these five has a mental model that transfers to provider number six and sixty.
        </p>
      </section>

      <section>
        <h2 style={{ fontSize: 24, marginTop: 36 }}>How each guide is researched</h2>
        <ol style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 10 }}>
          <li><strong>Official docs first.</strong> Setup steps, review requirements and timelines come from the provider&apos;s own documentation, never from blog posts. Every guide links its sources.</li>
          <li><strong>Per-claim verification.</strong> Load-bearing claims (approval requirements, wait times, prerequisites) are logged in the verification log with a source URL and the date checked.</li>
          <li><strong>Corrections are kept, not hidden.</strong> When research contradicted what we first believed - for example, that Slack&apos;s review takes days - the correction is logged in the open. That record is part of the guide&apos;s value.</li>
          <li><strong>Uncertainty is labelled.</strong> Anything we could not confirm is marked <em>unverified</em> with a note, instead of being presented as fact.</li>
        </ol>
        <p style={{ marginTop: 10 }}>
          Honest limitation: for this take-home we did not create real OAuth apps or submit anything for review,
          since that requires personal accounts, real products and credentials. Where a claim rests on docs
          rather than a live attempt, the guide says so. The research agent (try it on the{" "}
          <a href="/generate">Research an app</a> page) is the live demonstration of agents investigating a provider.
        </p>
      </section>

      <section>
        <h2 style={{ fontSize: 24, marginTop: 36 }}>How the live research agent works</h2>
        <ol style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 10 }}>
          <li><strong>Phase 1 - investigate.</strong> The agent searches the live web (Groq&apos;s built-in browser_search, or Google Search grounding when a Gemini key is used) for the provider&apos;s official OAuth documentation, review policies and marketplace rules, and collects the pages it used.</li>
          <li><strong>Phase 2 - structure.</strong> A second pass turns that research into the same guide format as the library: effort, waits, steps, agent-vs-you split, blockers.</li>
          <li><strong>Citations, then scepticism.</strong> The generated guide lists every source the agent used and a section titled <em>what the agent was not sure about</em>. Generated guides are labelled as unverified drafts until a human checks the load-bearing claims.</li>
        </ol>
      </section>

      <section>
        <h2 style={{ fontSize: 24, marginTop: 36 }}>What 100 apps would take</h2>
        <ul style={{ marginTop: 10, paddingLeft: 22, display: "grid", gap: 10 }}>
          <li>Seed the list from Composio&apos;s managed OAuth catalog and toolkit pages - it already identifies which providers need you to bring your own OAuth app.</li>
          <li>Run the research agent per provider to produce a draft guide, then verify the load-bearing claims against the linked sources before publishing.</li>
          <li>For the highest-stakes providers, attempt the real setup with sandbox accounts and record where docs and reality diverge.</li>
          <li>Stamp every guide with a check date and re-verify on a schedule - review policies change.</li>
        </ul>
      </section>

      <section className="note" style={{ marginTop: 36 }}>
        <strong>Known limitations.</strong> Review timelines are the providers&apos; stated maximums, not measured
        averages. Live-generated guides depend on a free-tier LLM quota and on search results being available.
        Generated guides are not persisted between deployments. All documentation is in English.
      </section>
    </div>
  );
}

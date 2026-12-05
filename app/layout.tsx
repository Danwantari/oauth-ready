import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "OAuth, Ready. - A field guide to third-party OAuth app approval",
  description:
    "How long each provider actually makes you wait, what to do while you wait, and a plan for your case. Built for the Composio APM take-home.",
};

const icons: Record<string, React.ReactNode> = {
  library: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),
  plan: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  ),
  research: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" />
    </svg>
  ),
  help: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.7-2.5 2-2.5 3.5" /><circle cx="12" cy="17" r="0.5" fill="currentColor" />
    </svg>
  ),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <aside className="sidebar">
            <Link href="/" className="logo" title="OAuth, Ready">
              O.
            </Link>
            <Link href="/#library" className="snav" title="The library">{icons.library}</Link>
            <Link href="/plan" className="snav" title="Make my plan">{icons.plan}</Link>
            <Link href="/generate" className="snav" title="Research your app">{icons.research}</Link>
            <Link href="/help" className="snav" title="Got stuck? We can help">{icons.help}</Link>
            <div className="foot">OAuth, Ready</div>
          </aside>
          <div className="content">
            <main>{children}</main>
            <footer className="site">
              <div className="wrap">
                <p>Built for the Composio APM take-home. Every wait figure is what the provider states, never a promise.</p>
              </div>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}

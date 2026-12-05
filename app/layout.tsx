import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "OAuth, Ready. - A field guide to third-party OAuth app approval",
  description:
    "How long each provider actually makes you wait, what to do while you wait, and a plan for your case. Built for the Composio APM take-home.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="masthead">
          <div className="wrap masthead-in">
            <Link href="/" className="wordmark">
              OAuth, <em>Ready.</em>
            </Link>
            <nav>
              <Link href="/#library">The library</Link>
              <Link href="/plan">Make my plan</Link>
              <Link href="/generate" className="btn" style={{ padding: "7px 13px", fontSize: 11 }}>
                Research your app
              </Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site">
          <div className="wrap">
            <p>
              Built for the Composio APM take-home. Every wait figure is what the provider states, never a promise.
              Set in Fraunces &amp; Inter.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}

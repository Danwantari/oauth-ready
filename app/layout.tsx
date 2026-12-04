import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "OAuth Ready - what connecting an app really takes",
  description:
    "Field guides to creating and getting approval for provider OAuth apps: effort, wait times, requirements, gotchas, and what an agent can do versus what you must.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="rule" style={{ borderTop: "none", borderBottom: "1px solid var(--line)" }}>
          <div className="wrap" style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", paddingTop: 16, paddingBottom: 16 }}>
            <Link href="/" style={{ textDecoration: "none" }}>
              <span className="serif" style={{ fontSize: 22, fontWeight: 700, color: "var(--ink)" }}>OAuth Ready</span>
              <span className="mono" style={{ fontSize: 11, color: "var(--ink-2)", marginLeft: 10, letterSpacing: "0.08em" }}>A FIELD GUIDE TO PROVIDER OAUTH APPS</span>
            </Link>
            <nav className="mono" style={{ fontSize: 12.5, display: "flex", gap: 22, letterSpacing: "0.04em" }}>
              <Link href="/">LIBRARY</Link>
              <Link href="/generate">RESEARCH AN APP</Link>
              <Link href="/method">HOW GUIDES ARE MADE</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer style={{ borderTop: "1px solid var(--line)", marginTop: 64 }}>
          <div className="wrap" style={{ paddingTop: 24, paddingBottom: 32, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <p className="mono" style={{ fontSize: 12, color: "var(--ink-2)" }}>
              BUILT FOR THE COMPOSIO APM (INTEGRATIONS) TAKE-HOME. GUIDES CHECKED AGAINST OFFICIAL DOCS ON 4 DEC 2026.
            </p>
            <p className="mono" style={{ fontSize: 12, color: "var(--ink-2)" }}>NO CREDENTIALS IN THIS PROJECT.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}

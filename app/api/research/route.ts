import { NextRequest, NextResponse } from "next/server";
import { researchApp, hasKey } from "@/lib/research";
import { demoRateLimit } from "@/lib/rate-limit";


export async function POST(req: NextRequest) {
  const limited = demoRateLimit(req);
  if (limited) return limited;
  let query = "";
  try {
    const body = await req.json();
    query = String(body?.query || "").trim();
  } catch {
    return NextResponse.json({ error: "Send JSON with a query field." }, { status: 400 });
  }
  if (!query || query.length > 200) {
    return NextResponse.json({ error: "Give an app name or website (max 200 characters)." }, { status: 400 });
  }
  if (!hasKey()) {
    return NextResponse.json(
      {
        error: "no-key",
        message:
          "No research key is set. Add GROQ_API_KEY (https://console.groq.com/keys) or GEMINI_API_KEY (https://aistudio.google.com/apikey) to .env.local and restart the dev server.",
      },
      { status: 503 }
    );
  }
  try {
    const result = await researchApp(query);
    return NextResponse.json(result);
  } catch (e) {
    const raw = e instanceof Error ? e.message : "Research failed.";
    const msg = /quota|rate limit|TPD|429|billing/i.test(raw)
      ? "The research agent is busy on its free-tier limit right now. Try again in a few minutes."
      : raw;
    return NextResponse.json({ error: "research-failed", message: msg }, { status: 502 });
  }
}

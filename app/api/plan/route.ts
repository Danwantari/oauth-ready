import { NextRequest, NextResponse } from "next/server";
import { buildPlan, PlanAnswers } from "@/lib/plan";
import { buildPlanLLM } from "@/lib/plan-llm";
import { getGuide } from "@/lib/guides";
import { hasKey } from "@/lib/research";
import { demoRateLimit } from "@/lib/rate-limit";

const GOALS = new Set(["read", "write", "offline"]);

export async function POST(req: NextRequest) {
  const limited = demoRateLimit(req);
  if (limited) return limited;
  let body: Partial<PlanAnswers>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Send JSON." }, { status: 400 });
  }
  const goals = (Array.isArray(body.goals) ? body.goals : []).filter((g): g is PlanAnswers["goals"][number] => GOALS.has(g as string));
  if (!goals.length) return NextResponse.json({ error: "Pick at least one thing the agent must do." }, { status: 400 });
  if (body.who !== "solo" && body.who !== "company") return NextResponse.json({ error: "Say whether you are solo or a company." }, { status: 400 });
  if (body.slug && !getGuide(body.slug)) return NextResponse.json({ error: "Unknown app." }, { status: 404 });
  if (!body.slug && !(body.liveGuide && body.liveGuide.name && Array.isArray(body.liveGuide.steps))) {
    return NextResponse.json({ error: "Send a library app slug or a generated guide." }, { status: 400 });
  }
  const answers: PlanAnswers = body.slug
    ? { slug: body.slug, goals, who: body.who }
    : { liveGuide: body.liveGuide, goals, who: body.who };
  if (hasKey()) {
    try {
      return NextResponse.json(await buildPlanLLM(answers));
    } catch {
      // fall through to the deterministic template
    }
  }
  return NextResponse.json({ ...buildPlan(answers), mode: "template" });
}

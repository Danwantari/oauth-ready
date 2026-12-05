import { NextRequest, NextResponse } from "next/server";
import { buildPlan, PlanAnswers } from "@/lib/plan";
import { getGuide } from "@/lib/guides";

const GOALS = new Set(["read", "write", "offline"]);

export async function POST(req: NextRequest) {
  let body: Partial<PlanAnswers>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Send JSON." }, { status: 400 });
  }
  const goals = (Array.isArray(body.goals) ? body.goals : []).filter((g): g is PlanAnswers["goals"][number] => GOALS.has(g as string));
  if (!goals.length) return NextResponse.json({ error: "Pick at least one thing the agent must do." }, { status: 400 });
  if (body.who !== "solo" && body.who !== "company") return NextResponse.json({ error: "Say whether you are solo or a company." }, { status: 400 });
  if (body.slug) {
    if (!getGuide(body.slug)) return NextResponse.json({ error: "Unknown app." }, { status: 404 });
    return NextResponse.json(buildPlan({ slug: body.slug, goals, who: body.who }));
  }
  if (body.liveGuide && body.liveGuide.name && Array.isArray(body.liveGuide.steps)) {
    return NextResponse.json(buildPlan({ liveGuide: body.liveGuide, goals, who: body.who }));
  }
  return NextResponse.json({ error: "Send a library app slug or a generated guide." }, { status: 400 });
}

import { Suspense } from "react";
import { getGuide, guides } from "@/lib/guides";
import HelpClient from "./HelpClient";

function contextFor(app: string): string {
  const g =
    getGuide(app.toLowerCase()) ||
    guides.find((x) => x.name.toLowerCase() === app.toLowerCase());
  if (!g) return "";
  const lines = [
    `Guide: ${g.name} (${g.category})`,
    `Approval: ${g.approval}`,
    `Provider wait: ${g.providerWait}`,
    "Steps:",
    ...g.steps.map((s, i) => `${i + 1}. ${s.title} - ${s.detail}${s.url ? ` (${s.url})` : ""}${s.stuck ? ` Common mistake: ${s.stuck}` : ""}`),
  ];
  return lines.join("\n").slice(0, 3500);
}

async function HelpInner({ searchParams }: { searchParams: Promise<{ app?: string }> }) {
  const { app } = await searchParams;
  const initial = app || "";
  return <HelpClient initialApp={initial} initialContext={initial ? contextFor(initial) : ""} />;
}

export default function HelpPage({ searchParams }: { searchParams: Promise<{ app?: string }> }) {
  return (
    <Suspense>
      <HelpInner searchParams={searchParams} />
    </Suspense>
  );
}

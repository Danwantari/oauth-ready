import { notFound } from "next/navigation";
import Link from "next/link";
import { guides, getGuide } from "@/lib/guides";
import GuideView from "@/components/GuideView";
import ShareButton from "@/components/ShareButton";

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  return (
    <div className="wrap" style={{ paddingTop: 40 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 10 }}>
        <Link href="/" className="mono" style={{ fontSize: 12.5 }}>&larr; BACK TO THE LIBRARY</Link>
        <ShareButton />
      </div>
      <GuideView guide={guide} sources={guide.sources} verification={guide.verification} composio={guide.composio} planHref={`/plan?app=${slug}`} />
      <div className="rule" style={{ marginTop: 56, paddingTop: 24 }}>
        <Link href="/generate">Research an app that is not in the library &rarr;</Link>
      </div>
    </div>
  );
}

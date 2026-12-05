import { NextRequest, NextResponse } from "next/server";
import { demoRateLimit } from "@/lib/rate-limit";
import { hasGeminiKey } from "@/lib/gemini";
import { hasGroqKey, stripCitations, pickSources } from "@/lib/groq";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const GROQ_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

interface Source {
  title: string;
  url: string;
}

function helpPrompt(app: string, question: string, context: string): string {
  return `You are a setup helper for a developer who is creating an OAuth app with ${app} so users can connect it to an AI agent.
${context ? `They are following this guide, which the agent wrote earlier:\n${context}\n` : ""}
Their question: "${question}"
${context ? "" : "If the question does not make clear which provider they mean, ask them to confirm the provider before answering.\n"}
Rules:
- Answer the specific question, step by step where it helps.
- Ground every factual claim in the provider's official documentation. Search the docs first and open the pages you rely on.
- Put the exact documentation URL next to each claim it supports. Never invent a URL.
- If the docs do not say, write "the docs do not say" instead of guessing.
- If they attached a screenshot, read what is on screen, say what it shows, and point at the exact field or button they should use next.
- Keep it short. Plain steps, no filler.`;
}

async function geminiHelp(prompt: string, image: { mime: string; data: string } | null): Promise<{ answer: string; sources: Source[] }> {
  const parts: unknown[] = [{ text: prompt }];
  if (image) parts.push({ inline_data: { mime_type: image.mime, data: image.data } });
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY || "" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0.2 },
      }),
      cache: "no-store",
    }
  );
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message || `Gemini API error ${res.status}`);
  const cand = json.candidates?.[0];
  const answer = (cand?.content?.parts || []).map((p: { text?: string }) => p.text || "").join("");
  if (!answer.trim()) throw new Error("The helper returned no answer. Try again.");
  const sources: Source[] = [];
  const seen = new Set<string>();
  for (const chunk of cand?.groundingMetadata?.groundingChunks || []) {
    const u = chunk?.web?.uri;
    if (u && !seen.has(u)) {
      seen.add(u);
      sources.push({ title: chunk.web.title || u, url: u });
    }
  }
  return { answer, sources };
}

async function groqHelp(prompt: string): Promise<{ answer: string; sources: Source[] }> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY || ""}` },
    body: JSON.stringify({
      model: GROQ_MODEL,
      reasoning_effort: "low",
      max_completion_tokens: 3000,
      tool_choice: "required",
      tools: [{ type: "browser_search" }],
      messages: [{ role: "user", content: prompt }],
    }),
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message || `Groq API error ${res.status}`);
  const msg = json.choices?.[0]?.message;
  const answer = stripCitations(msg?.content || "");
  if (!answer) throw new Error("The helper returned no answer. Try again.");
  // Drop placeholder URLs the answer text mentions as examples (example.com, yourdomain.com).
  const junk = /\b(example\.com|yourdomain\.com|localhost|127\.0\.0\.1)\b/;
  const sources = pickSources(answer, msg?.executed_tools || []).filter((s) => !junk.test(s.url));
  return { answer, sources };
}

export async function POST(req: NextRequest) {
  const limited = demoRateLimit(req);
  if (limited) return limited;
  let app = "";
  let question = "";
  let context = "";
  let image: { mime: string; data: string } | null = null;
  try {
    const form = await req.formData();
    app = String(form.get("app") || "").trim().slice(0, 120);
    question = String(form.get("question") || "").trim().slice(0, 2000);
    context = String(form.get("context") || "").trim().slice(0, 4000);
    const file = form.get("image");
    if (file instanceof File && file.size > 0) {
      if (file.size > 8 * 1024 * 1024) {
        return NextResponse.json({ error: "file-too-large", message: "Attachments are limited to 8 MB." }, { status: 400 });
      }
      const mime = file.type || "application/octet-stream";
      if (!/^(image\/|application\/pdf$)/.test(mime)) {
        return NextResponse.json({ error: "bad-file", message: "Attach an image (screenshot) or a PDF." }, { status: 400 });
      }
      image = { mime, data: Buffer.from(await file.arrayBuffer()).toString("base64") };
    }
  } catch {
    return NextResponse.json({ error: "Send form data with app and question fields." }, { status: 400 });
  }
  if (!question) {
    return NextResponse.json({ error: "Ask a question first." }, { status: 400 });
  }
  if (image && !hasGeminiKey()) {
    return NextResponse.json(
      { error: "no-image-model", message: "Reading screenshots needs a Gemini key. Set GEMINI_API_KEY, or ask without the attachment." },
      { status: 503 }
    );
  }
  if (!hasGeminiKey() && !hasGroqKey()) {
    return NextResponse.json({ error: "no-key", message: "No research key is set on this deployment." }, { status: 503 });
  }
  const prompt = helpPrompt(app || "the provider they are asking about", question, context);
  // Prefer Gemini (it can read screenshots); fall back to Groq text-only when Gemini
  // is missing or out of quota.
  const errors: string[] = [];
  if (hasGeminiKey()) {
    try {
      return NextResponse.json(await geminiHelp(prompt, image));
    } catch (e) {
      errors.push(e instanceof Error ? e.message : "Gemini failed.");
    }
  }
  if (hasGroqKey()) {
    try {
      const out = await groqHelp(image ? prompt + "\n(The user also attached a file you cannot see. Answer from the question text and the docs.)" : prompt);
      return NextResponse.json(out);
    } catch (e) {
      errors.push(e instanceof Error ? e.message : "Groq failed.");
    }
  }
  const raw = errors.join(" ");
  const message = /quota|rate limit|TPD|429|billing/i.test(raw)
    ? "The helper is busy on its free-tier limit right now. Try again in a few minutes."
    : raw || "The helper failed.";
  return NextResponse.json({ error: "help-failed", message }, { status: 502 });
}

// Verify that URLs a guide cites actually open. A link the agent invented usually
// 404s; those get stripped before the guide is shown.
async function checkOne(url: string): Promise<boolean> {
  for (const method of ["HEAD", "GET"] as const) {
    try {
      const res = await fetch(url, {
        method,
        redirect: "follow",
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
        headers: { "User-Agent": "Mozilla/5.0 (link check)" },
      });
      // Some servers reject HEAD; fall through to GET on 405.
      if (method === "HEAD" && res.status === 405) continue;
      return res.status < 400;
    } catch {
      if (method === "GET") return false;
    }
  }
  return false;
}

export async function verifyUrls(urls: string[]): Promise<Map<string, boolean>> {
  const unique = [...new Set(urls.filter((u) => /^https?:\/\//.test(u)))];
  const out = new Map<string, boolean>();
  const chunk = 6;
  for (let i = 0; i < unique.length; i += chunk) {
    const results = await Promise.all(unique.slice(i, i + chunk).map(async (u) => [u, await checkOne(u)] as const));
    for (const [u, ok] of results) out.set(u, ok);
  }
  return out;
}

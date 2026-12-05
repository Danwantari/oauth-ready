import { NextRequest, NextResponse } from "next/server";

// Best-effort demo bound: per-network hourly cap plus a per-instance daily cap.
// On serverless, instances each keep their own counters, so the real hard stop
// remains the provider's own daily quota; this keeps casual abuse from burning it fast.
const buckets = new Map<string, { count: number; reset: number }>();
let dailyCount = 0;
let dailyReset = Date.now() + 24 * 3600e3;

const PER_HOUR = Number(process.env.DEMO_RATE_PER_HOUR) || 20;
const PER_DAY = Number(process.env.DEMO_RATE_PER_DAY) || 200;

export function demoRateLimit(req: NextRequest): NextResponse | null {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const b = buckets.get(ip);
  if (!b || b.reset < now) {
    buckets.set(ip, { count: 1, reset: now + 3600e3 });
  } else if (++b.count > PER_HOUR) {
    return NextResponse.json(
      { error: "rate-limited", message: "Hourly demo limit reached for this network. Try again in a bit." },
      { status: 429 }
    );
  }
  if (dailyReset < now) {
    dailyCount = 0;
    dailyReset = now + 24 * 3600e3;
  }
  if (++dailyCount > PER_DAY) {
    return NextResponse.json(
      { error: "rate-limited", message: "Today's demo limit is reached. The hosted demo resets tomorrow." },
      { status: 429 }
    );
  }
  return null;
}

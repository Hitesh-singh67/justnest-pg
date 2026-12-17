import { NextResponse } from "next/server";
import { getSessionCookieConfig, signSessionToken } from "@/lib/auth";
import { loginWithPassword } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const body = (await req.json()) as {
      identifier?: string;
      password?: string;
    };

    const identifier = body.identifier?.trim() || "";
    if (!identifier || !body.password) {
      return NextResponse.json(
        { error: "Enter your mobile number or email and password." },
        { status: 400 }
      );
    }

    // Brute-force protection: max 5 attempts per 5 minutes per identifier+IP
    const rl = checkRateLimit(`login_pw:${identifier.toLowerCase()}:${ip}`, 5, 300_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many failed login attempts. Account locked for ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const result = await loginWithPassword({
      identifier,
      password: body.password,
    });

    if (!result.ok || !result.user) {
      return NextResponse.json({ error: result.error || "Invalid credentials" }, { status: 401 });
    }

    const token = signSessionToken(result.user);
    const res = NextResponse.json({ ok: true, user: result.user });
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Login failed" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { getSessionCookieConfig, isValidIndianPhone, normalizeIndianPhone, signSessionToken } from "@/lib/auth";
import { verifyOtpAndGetUser } from "@/lib/db";
import { isDelhiNcrCity } from "@/lib/geo";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { UserRole } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const body = (await req.json()) as {
      phone?: string;
      code?: string;
      name?: string;
      email?: string;
      city?: string;
      role?: UserRole;
      occupation?: string;
    };

    if (!body.phone || !isValidIndianPhone(body.phone)) {
      return NextResponse.json({ error: "Valid 10-digit Indian phone number required." }, { status: 400 });
    }

    const normalized = normalizeIndianPhone(body.phone);
    const rl = checkRateLimit(`otp_verify:${normalized}:${ip}`, 5, 300_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many wrong OTP attempts. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    if (!body.code || !/^\d{6}$/.test(body.code.trim())) {
      return NextResponse.json({ error: "Enter the 6-digit OTP." }, { status: 400 });
    }
    if (body.city && !isDelhiNcrCity(body.city)) {
      return NextResponse.json(
        { error: "Please choose a city in the Delhi NCR region." },
        { status: 400 }
      );
    }

    const result = await verifyOtpAndGetUser({
      phone: body.phone,
      code: body.code.trim(),
      name: body.name,
      email: body.email,
      city: body.city,
      role: body.role,
      occupation: body.occupation,
    });

    if (!result.ok || !result.user) {
      return NextResponse.json({ error: result.error || "OTP verification failed" }, { status: 401 });
    }

    const token = signSessionToken(result.user);
    const response = NextResponse.json({
      ok: true,
      isNewUser: result.isNewUser,
      user: result.user,
    });
    response.cookies.set(getSessionCookieConfig(token));
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "OTP verification error" },
      { status: 500 }
    );
  }
}

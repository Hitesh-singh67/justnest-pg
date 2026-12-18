import { NextResponse } from "next/server";
import {
  getSessionCookieConfig,
  isValidIndianPhone,
  normalizeIndianPhone,
  signSessionToken,
  validateStrongPassword,
} from "@/lib/auth";
import { signupWithPassword } from "@/lib/db";
import { isDelhiNcrCity } from "@/lib/geo";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getConfiguredOtpChannel } from "@/lib/sms";
import type { UserRole } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      city?: string;
      password?: string;
      phoneOtp?: string;
      emailOtp?: string;
      role?: UserRole;
      occupation?: string;
    };

    const phone = body.phone?.trim() || "";
    if (!phone || !isValidIndianPhone(phone)) {
      return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
    }

    const normalizedPhone = normalizeIndianPhone(phone);
    const rl = checkRateLimit(`signup_verify:${normalizedPhone}:${ip}`, 5, 300_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many OTP verification attempts. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const name = body.name?.trim() || "";
    if (name.length < 2) {
      return NextResponse.json({ error: "Please enter your full name (min 2 characters)." }, { status: 400 });
    }

    const email = body.email?.trim() || "";
    const city = body.city?.trim() || "";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid Gmail / email address." }, { status: 400 });
    }
    if (!city || !isDelhiNcrCity(city)) {
      return NextResponse.json({ error: "Select a valid city in the Delhi NCR region." }, { status: 400 });
    }

    const pwCheck = validateStrongPassword(body.password || "");
    if (!pwCheck.valid) {
      return NextResponse.json({ error: pwCheck.error }, { status: 400 });
    }

    const phoneOtpRequired = Boolean(getConfiguredOtpChannel());
    const phoneOtp = body.phoneOtp?.trim() || "";
    const emailOtp = body.emailOtp?.trim() || "";
    if (phoneOtpRequired && !/^\d{6}$/.test(phoneOtp)) {
      return NextResponse.json({ error: "Enter the 6-digit Mobile Phone OTP." }, { status: 400 });
    }
    if (!/^\d{6}$/.test(emailOtp)) {
      return NextResponse.json({ error: "Enter the 6-digit Email OTP." }, { status: 400 });
    }

    const result = await signupWithPassword({
      name,
      phone,
      email,
      city,
      password: body.password!,
      phoneOtp,
      emailOtp,
      requirePhoneOtp: phoneOtpRequired,
      role: body.role,
      occupation: body.occupation,
    });

    if (!result.ok || !result.user) {
      return NextResponse.json({ error: result.error || "Verification or signup failed" }, { status: 400 });
    }

    const token = signSessionToken(result.user);
    const res = NextResponse.json({ ok: true, user: result.user }, { status: 201 });
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Signup error" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { isValidIndianPhone, validateStrongPassword } from "@/lib/auth";
import { checkSignupAvailability, createDualSignupOtps } from "@/lib/db";
import { getConfiguredEmailChannel, sendEmailOtp } from "@/lib/email";
import { isDelhiNcrCity } from "@/lib/geo";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getConfiguredOtpChannel, sendSmsOtp } from "@/lib/sms";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`signup_send_otps:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many verification requests. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      city?: string;
      password?: string;
    };

    const name = body.name?.trim() || "";
    const phone = body.phone?.trim() || "";
    const email = body.email?.trim() || "";
    const city = body.city?.trim() || "";

    if (name.length < 2) {
      return NextResponse.json({ error: "Enter your full name (min 2 characters)." }, { status: 400 });
    }
    if (!phone || !isValidIndianPhone(phone)) {
      return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
    }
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

    const avail = await checkSignupAvailability(phone, email);
    if (!avail.available) {
      return NextResponse.json({ error: avail.error }, { status: 409 });
    }

    const phoneChannel = getConfiguredOtpChannel();
    const emailChannel = getConfiguredEmailChannel();
    if (!phoneChannel || !emailChannel) {
      const missing: string[] = [];
      if (!phoneChannel) missing.push("Phone OTP (WhatsApp / Fast2SMS / Twilio)");
      if (!emailChannel) missing.push("Email OTP (Gmail SMTP / Resend / Brevo)");
      return NextResponse.json(
        {
          error: `Live dual verification requires ${missing.join(" and ")} credentials configured in .env.`,
        },
        { status: 503 }
      );
    }

    const otps = await createDualSignupOtps(phone, email);
    const [phoneRes, emailRes] = await Promise.all([
      sendSmsOtp(otps.phone, otps.phoneOtp),
      sendEmailOtp(otps.email, otps.emailOtp, name),
    ]);

    if (phoneRes.deliveredVia === "not_configured" || emailRes.deliveredVia === "not_configured") {
      const errs = [phoneRes.providerError, emailRes.providerError].filter(Boolean).join(" | ");
      return NextResponse.json(
        { error: errs || "Failed to dispatch Phone or Email OTP. Check provider settings." },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      phone: otps.phone,
      email: otps.email,
      phoneChannel: phoneRes.deliveredVia,
      emailChannel: emailRes.deliveredVia,
      message: `6-digit verification codes sent to ${otps.phone} (${phoneRes.deliveredVia}) and ${otps.email}.`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send verification OTPs" },
      { status: 500 }
    );
  }
}

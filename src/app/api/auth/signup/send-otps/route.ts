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
    if (!emailChannel) {
      return NextResponse.json(
        {
          error: "Live Email OTP requires Gmail SMTP (SMTP_USER/SMTP_PASS), Resend, or Brevo credentials configured.",
        },
        { status: 503 }
      );
    }

    const phoneOtpRequired = Boolean(phoneChannel);
    const otps = await createDualSignupOtps(phone, email, phoneOtpRequired);

    const emailPromise = sendEmailOtp(otps.email, otps.emailOtp, name);
    const phonePromise = phoneOtpRequired
      ? sendSmsOtp(otps.phone, otps.phoneOtp)
      : Promise.resolve(null);
    const [phoneRes, emailRes] = await Promise.all([phonePromise, emailPromise]);

    if (
      emailRes.deliveredVia === "not_configured" ||
      (phoneRes && phoneRes.deliveredVia === "not_configured")
    ) {
      const errs = [phoneRes?.providerError, emailRes.providerError].filter(Boolean).join(" | ");
      return NextResponse.json(
        { error: errs || "Failed to dispatch verification OTP. Check provider settings." },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      phone: otps.phone,
      email: otps.email,
      phoneChannel: phoneRes?.deliveredVia ?? null,
      emailChannel: emailRes.deliveredVia,
      phoneOtpRequired,
      message: phoneOtpRequired && phoneRes
        ? `6-digit verification codes sent to ${otps.phone} (${phoneRes.deliveredVia}) and ${otps.email}.`
        : `6-digit verification code sent to ${otps.email}. Check your inbox (and spam folder).`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send verification OTPs" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { isValidIndianPhone } from "@/lib/auth";
import { createOtpForPhone } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendSmsOtp } from "@/lib/sms";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`otp_send:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many OTP requests. Please wait ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = (await req.json()) as { phone?: string };
    const rawPhone = body.phone?.trim() || "";
    if (!isValidIndianPhone(rawPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number (starting with 6-9)." },
        { status: 400 }
      );
    }

    const { phone, code, isExistingUser } = await createOtpForPhone(rawPhone);
    const dispatch = await sendSmsOtp(phone, code);

    if (dispatch.deliveredVia === "not_configured") {
      return NextResponse.json(
        {
          error: dispatch.providerError
            ? `OTP delivery failed: ${dispatch.providerError}`
            : "Live WhatsApp/SMS OTP is not configured yet. Please sign up or log in with your Password.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      phone,
      isExistingUser,
      deliveredVia: dispatch.deliveredVia,
      message:
        dispatch.deliveredVia === "whatsapp"
          ? `6-digit OTP sent to your WhatsApp (${phone}).`
          : `6-digit OTP sent via SMS to ${phone}.`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send OTP" },
      { status: 500 }
    );
  }
}

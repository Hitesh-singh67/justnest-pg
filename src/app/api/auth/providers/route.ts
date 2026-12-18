import { NextResponse } from "next/server";
import { getConfiguredEmailChannel } from "@/lib/email";
import { getConfiguredOtpChannel } from "@/lib/sms";

export async function GET() {
  const otpChannel = getConfiguredOtpChannel();
  const emailChannel = getConfiguredEmailChannel();
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  return NextResponse.json({
    passwordEnabled: true,
    otpEnabled: Boolean(otpChannel),
    otpChannel,
    emailOtpEnabled: Boolean(emailChannel),
    emailChannel,
    dualSignupOtpReady: Boolean(otpChannel && emailChannel),
    signupOtpReady: Boolean(emailChannel),
    googleEnabled,
  });
}

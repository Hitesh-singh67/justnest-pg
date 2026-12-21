import { NextResponse } from "next/server";
import { getEnvStatus, isPostgresConnected } from "@/lib/db";

export async function GET() {
  let postgresConnected = false;
  let dbError: string | null = null;
  try {
    postgresConnected = await isPostgresConnected();
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Database unreachable";
  }

  const env = getEnvStatus();

  let pythonServiceStatus = "not_configured";
  if (env.pythonServiceUrl) {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 1200);
      const res = await fetch(`${env.pythonServiceUrl}/health`, { signal: controller.signal });
      clearTimeout(t);
      pythonServiceStatus = res.ok ? "connected" : "error";
    } catch {
      pythonServiceStatus = "unreachable";
    }
  }

  const statusCode = dbError ? 503 : 200;
  return NextResponse.json(
    {
      ok: !dbError,
      brand: "JustNest",
      region: "Pan-India",
      supportedPropertyTypes: ["PG", "APARTMENT", "INDEPENDENT_HOUSE"],
      pgOnlyPolicy: false,
      postgresConnected,
      dataMode: postgresConnected ? "postgresql" : "local_json_fallback",
      dbError,
      pythonServiceStatus,
      googleMapsConfigured: env.googleMapsConfigured,
      googleOAuthConfigured: Boolean(
        process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
      ),
      smsConfigured: Boolean(
        process.env.FAST2SMS_API_KEY?.trim() ||
          (process.env.TWILIO_ACCOUNT_SID?.trim() && process.env.TWILIO_AUTH_TOKEN?.trim())
      ),
      whatsappOtpConfigured: Boolean(
        process.env.WHATSAPP_ACCESS_TOKEN?.trim() && process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()
      ),
      emailOtpConfigured: Boolean(
        process.env.RESEND_API_KEY?.trim() ||
          process.env.BREVO_API_KEY?.trim() ||
          (process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim())
      ),
      cloudinaryConfigured: Boolean(
        process.env.CLOUDINARY_CLOUD_NAME?.trim() && process.env.CLOUDINARY_UPLOAD_PRESET?.trim()
      ),
    },
    { status: statusCode }
  );
}

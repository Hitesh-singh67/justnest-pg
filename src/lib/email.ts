import nodemailer from "nodemailer";

export interface EmailDispatchResult {
  deliveredVia: "resend" | "brevo" | "smtp" | "not_configured";
  providerError?: string;
}

export function getConfiguredEmailChannel(): "resend" | "brevo" | "smtp" | null {
  if (process.env.RESEND_API_KEY?.trim()) return "resend";
  if (process.env.BREVO_API_KEY?.trim()) return "brevo";
  if (process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()) return "smtp";
  return null;
}

export async function sendEmailOtp(
  toEmail: string,
  code: string,
  recipientName?: string
): Promise<EmailDispatchResult> {
  const email = toEmail.trim().toLowerCase();
  const safeName = recipientName?.trim() || "there";
  const subject = `${code} is your JustNest verification code`;
  const text = `Hi ${safeName},\n\nYour JustNest email verification OTP is ${code}. It is valid for 10 minutes.\n\nDo not share this code with anyone.\n— JustNest Team`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e7e5e4;border-radius:16px;background:#ffffff;">
      <h2 style="margin:0 0 8px;color:#0f766e;">JustNest Verification</h2>
      <p style="margin:0 0 16px;color:#334155;font-size:14px;">Hi ${safeName}, enter this 6-digit code to verify your email address:</p>
      <div style="padding:14px 20px;background:#effcf9;border:1px solid #a7ebe0;border-radius:12px;text-align:center;font-size:28px;font-weight:800;letter-spacing:6px;color:#0b3b38;">
        ${code}
      </div>
      <p style="margin:16px 0 0;color:#64748b;font-size:12px;">Valid for 10 minutes. If you didn't request this on JustNest, ignore this email.</p>
    </div>
  `;

  // 1. Resend API
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const from = process.env.SMTP_FROM?.trim() || "JustNest <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, to: [email], subject, html, text }),
      });
      if (res.ok) return { deliveredVia: "resend" };
      const errBody = await res.json().catch(() => ({}));
      const msg = (errBody as { message?: string })?.message || `Resend HTTP ${res.status}`;
      console.error("[JustNest Email OTP] Resend failed:", msg);
      return { deliveredVia: "not_configured", providerError: msg };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Resend request failed";
      return { deliveredVia: "not_configured", providerError: msg };
    }
  }

  // 2. Brevo API
  const brevoKey = process.env.BREVO_API_KEY?.trim();
  if (brevoKey) {
    try {
      const senderEmail = process.env.SMTP_USER?.trim() || "noreply@justnest.in";
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sender: { name: "JustNest", email: senderEmail },
          to: [{ email, name: safeName }],
          subject,
          htmlContent: html,
          textContent: text,
        }),
      });
      if (res.ok) return { deliveredVia: "brevo" };
      const msg = `Brevo HTTP ${res.status}`;
      return { deliveredVia: "not_configured", providerError: msg };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Brevo request failed";
      return { deliveredVia: "not_configured", providerError: msg };
    }
  }

  // 3. Gmail / Custom SMTP via Nodemailer
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    try {
      const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
      const port = Number(process.env.SMTP_PORT || "465");
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM?.trim() || `JustNest <${smtpUser}>`,
        to: email,
        subject,
        text,
        html,
      });
      return { deliveredVia: "smtp" };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "SMTP delivery failed";
      console.error("[JustNest Email OTP] SMTP failed:", msg);
      return { deliveredVia: "not_configured", providerError: msg };
    }
  }

  return { deliveredVia: "not_configured" };
}

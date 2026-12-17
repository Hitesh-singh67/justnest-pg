export interface SmsDispatchResult {
  deliveredVia: "whatsapp" | "fast2sms" | "twilio" | "not_configured";
  providerError?: string;
}

export function getConfiguredOtpChannel(): "whatsapp" | "sms" | null {
  if (process.env.WHATSAPP_ACCESS_TOKEN?.trim() && process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()) {
    return "whatsapp";
  }
  if (
    process.env.FAST2SMS_API_KEY?.trim() ||
    (process.env.TWILIO_ACCOUNT_SID?.trim() &&
      process.env.TWILIO_AUTH_TOKEN?.trim() &&
      process.env.TWILIO_FROM_NUMBER?.trim())
  ) {
    return "sms";
  }
  return null;
}

/**
 * Dispatches a 6-digit OTP strictly via an authenticated live provider:
 * 1. Meta WhatsApp Cloud API
 * 2. Fast2SMS
 * 3. Twilio
 * Never returns or exposes OTP codes to the client browser.
 */
export async function sendSmsOtp(phone: string, code: string): Promise<SmsDispatchResult> {
  const digits = phone.replace(/\D/g, "");
  const e164NoPlus = digits.length === 10 ? `91${digits}` : digits;
  const tenDigits = digits.slice(-10);

  // 1. Meta WhatsApp Cloud API
  const waToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const waTemplate = process.env.WHATSAPP_TEMPLATE_NAME?.trim();
  const waLang = process.env.WHATSAPP_TEMPLATE_LANG?.trim() || "en_US";
  const waIsAuthTemplate = process.env.WHATSAPP_AUTH_TEMPLATE === "true";

  if (waToken && waPhoneId) {
    const endpoint = `https://graph.facebook.com/v21.0/${waPhoneId}/messages`;

    const payload = waTemplate
      ? {
          messaging_product: "whatsapp",
          to: e164NoPlus,
          type: "template",
          template: {
            name: waTemplate,
            language: { code: waLang },
            components: [
              {
                type: "body",
                parameters: [{ type: "text", text: code }],
              },
              ...(waIsAuthTemplate
                ? [
                    {
                      type: "button",
                      sub_type: "url",
                      index: "0",
                      parameters: [{ type: "text", text: code }],
                    },
                  ]
                : []),
            ],
          },
        }
      : {
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: e164NoPlus,
          type: "text",
          text: {
            preview_url: false,
            body: `Your JustNest PG verification OTP is *${code}*. Valid for 10 minutes. Do not share this code with anyone.`,
          },
        };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${waToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        return { deliveredVia: "whatsapp" };
      }

      const errBody = await res.json().catch(() => ({}));
      const errMsg =
        (errBody as { error?: { message?: string } })?.error?.message ||
        `WhatsApp API HTTP ${res.status}`;
      console.error("[JustNest WhatsApp OTP] Delivery failed:", errMsg);
      return { deliveredVia: "not_configured", providerError: errMsg };
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "WhatsApp API request failed";
      console.error("[JustNest WhatsApp OTP] Error:", errMsg);
      return { deliveredVia: "not_configured", providerError: errMsg };
    }
  }

  // 2. Fast2SMS (Indian OTP SMS gateway)
  const fast2smsKey = process.env.FAST2SMS_API_KEY?.trim();
  if (fast2smsKey) {
    try {
      const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
        method: "POST",
        headers: {
          authorization: fast2smsKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          route: "otp",
          variables_values: code,
          numbers: tenDigits,
        }),
      });
      if (res.ok) {
        return { deliveredVia: "fast2sms" };
      }
    } catch (err) {
      console.error("[JustNest SMS] Fast2SMS failed:", err);
    }
  }

  // 3. Twilio Programmable SMS
  const twSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const twToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const twFrom = process.env.TWILIO_FROM_NUMBER?.trim();
  if (twSid && twToken && twFrom) {
    try {
      const auth = Buffer.from(`${twSid}:${twToken}`).toString("base64");
      const form = new URLSearchParams({
        To: phone,
        From: twFrom,
        Body: `Your JustNest PG verification OTP is ${code}. Valid for 10 minutes.`,
      });
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twSid}/Messages.json`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      });
      if (res.ok) {
        return { deliveredVia: "twilio" };
      }
    } catch (err) {
      console.error("[JustNest SMS] Twilio failed:", err);
    }
  }

  return { deliveredVia: "not_configured" };
}

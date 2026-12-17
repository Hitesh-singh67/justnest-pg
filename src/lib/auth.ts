import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { SessionUser, UserRole } from "./types";

const COOKIE_NAME = "justnest_session";

function getSecret(): string {
  return process.env.AUTH_SECRET || "justnest-dev-secret-change-in-production-2026";
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `+91${digits.slice(1)}`;
  return `+91${digits.slice(-10)}`;
}

export function isValidIndianPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  const ten = digits.length === 10 ? digits : digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : "";
  return /^[6-9]\d{9}$/.test(ten);
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const ten = digits.slice(-10);
  if (ten.length < 10) return "+91 ••••• •••••";
  return `+91 ${ten.slice(0, 2)}••• ••${ten.slice(7)}`;
}

export function signSessionToken(user: SessionUser): string {
  const payload = Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function hashOtpCode(phone: string, code: string): string {
  return crypto.createHmac("sha256", getSecret()).update(`${phone}:${code}`).digest("hex");
}

export function validateStrongPassword(password: string): { valid: boolean; error?: string } {
  if (password.length < 8) {
    return { valid: false, error: "Password must be at least 8 characters long." };
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return { valid: false, error: "Password must include at least one letter and one number." };
  }
  return { valid: true };
}

export function verifySessionToken(token?: string | null): SessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionUser;
    if (!parsed.id || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getSessionCookieConfig(token: string) {
  const isHttps = Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://"));
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  };
}

export function getClearCookieConfig() {
  const isHttps = Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://"));
  return {
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}

export function isConfiguredAdmin(phone?: string | null, email?: string | null): boolean {
  const adminPhones = (process.env.ADMIN_PHONES || "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => normalizeIndianPhone(p));
  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (phone && adminPhones.includes(normalizeIndianPhone(phone))) return true;
  if (email && adminEmails.includes(email.trim().toLowerCase())) return true;
  return false;
}

export function getRequestOrigin(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const proto = req.headers.get("x-forwarded-proto");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (proto && host) return `${proto}://${host}`;
  if (host) return `${host.includes("localhost") || host.startsWith("127.") ? "http" : "https"}://${host}`;
  if (configured) return configured.replace(/\/$/, "");
  return new URL(req.url).origin;
}

export function hasRole(user: SessionUser | null, roles: UserRole[]): boolean {
  return Boolean(user && roles.includes(user.role));
}

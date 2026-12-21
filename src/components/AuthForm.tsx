"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
} from "lucide-react";
import { POPULAR_INDIAN_CITIES } from "@/lib/geo";
import type { SessionUser, UserRole } from "@/lib/types";

interface AuthFormProps {
  defaultRole?: UserRole;
  reason?: string;
  onSuccess: (user: SessionUser) => void;
}

interface ProviderCapabilities {
  passwordEnabled: boolean;
  otpEnabled: boolean;
  otpChannel: "whatsapp" | "sms" | null;
  emailOtpEnabled: boolean;
  emailChannel: "resend" | "brevo" | "smtp" | null;
  dualSignupOtpReady: boolean;
  googleEnabled: boolean;
}

export function AuthForm({
  defaultRole = "TENANT",
  reason,
  onSuccess,
}: AuthFormProps) {
  const [tab, setTab] = useState<"LOGIN" | "SIGNUP">("LOGIN");
  const [loginMethod, setLoginMethod] = useState<"PASSWORD" | "OTP">("PASSWORD");
  const [providers, setProviders] = useState<ProviderCapabilities>({
    passwordEnabled: true,
    otpEnabled: false,
    otpChannel: null,
    emailOtpEnabled: false,
    emailChannel: null,
    dualSignupOtpReady: false,
    googleEnabled: false,
  });

  // Login (Password)
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Login (Live OTP when WhatsApp/SMS gateway is configured)
  const [otpStep, setOtpStep] = useState<"PHONE" | "OTP">("PHONE");
  const [otpPhone, setOtpPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpNotice, setOtpNotice] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);

  // Signup (First-Time Profile + Strong Password + Dual Phone & Email OTP Verification)
  const [signupStep, setSignupStep] = useState<"DETAILS" | "VERIFY_OTPS">("DETAILS");
  const [role, setRole] = useState<UserRole>(defaultRole === "OWNER" ? "OWNER" : "TENANT");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState<string>("Bengaluru");
  const [occupation, setOccupation] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [signupPhoneOtp, setSignupPhoneOtp] = useState("");
  const [signupEmailOtp, setSignupEmailOtp] = useState("");
  const [signupPhoneOtpRequired, setSignupPhoneOtpRequired] = useState(false);
  const [signupOtpNotice, setSignupOtpNotice] = useState<string | null>(null);
  const [signupResendSec, setSignupResendSec] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setRole(defaultRole === "OWNER" ? "OWNER" : "TENANT");
  }, [defaultRole]);

  useEffect(() => {
    fetch("/api/auth/providers", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: ProviderCapabilities | null) => {
        if (d) setProviders(d);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const t = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendSeconds]);

  useEffect(() => {
    if (signupResendSec <= 0) return;
    const t = setTimeout(() => setSignupResendSec((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [signupResendSec]);

  const hasLength = password.length >= 8;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasDigit = /\d/.test(password);

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.user) {
        setError(data.error || "Invalid mobile/email or password.");
        return;
      }
      onSuccess(data.user);
    } catch {
      setError("Network error logging in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendSignupOtps(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setSignupOtpNotice(null);
    if (!hasLength || !hasLetter || !hasDigit) {
      setError("Password must be at least 8 characters with letters and numbers.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup/send-otps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          city,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send verification OTPs.");
        return;
      }
      setSignupPhoneOtpRequired(Boolean(data.phoneOtpRequired));
      setSignupOtpNotice(
        data.message ||
          (data.phoneOtpRequired
            ? `Verification codes sent to +91 ${phone} and ${email}. Enter both codes below.`
            : `Verification code sent to ${email}. Enter the 6-digit code below.`)
      );
      setSignupResendSec(45);
      setSignupStep("VERIFY_OTPS");
    } catch {
      setError("Network error sending verification OTPs.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifySignupOtps(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          city,
          role,
          occupation: occupation.trim() || undefined,
          password,
          phoneOtp: signupPhoneOtp.trim(),
          emailOtp: signupEmailOtp.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.user) {
        setError(data.error || "Verification failed.");
        return;
      }
      setSignupStep("DETAILS");
      setSignupPhoneOtp("");
      setSignupEmailOtp("");
      onSuccess(data.user);
    } catch {
      setError("Network error verifying account.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendLoginOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setOtpNotice(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: otpPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send OTP.");
        return;
      }
      setOtpNotice(
        data.message || `6-digit OTP sent to +91 ${otpPhone}. Enter the code you received.`
      );
      setResendSeconds(45);
      setOtpStep("OTP");
    } catch {
      setError("Network error sending OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyLoginOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: otpPhone, code: otpCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.user) {
        setError(data.error || "OTP verification failed.");
        return;
      }
      setOtpStep("PHONE");
      setOtpCode("");
      onSuccess(data.user);
    } catch {
      setError("Network error verifying OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {reason && (
        <div className="rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs font-medium text-brand-700">
          {reason}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Google OAuth Button — rendered only when live Google OAuth keys are configured */}
      {providers.googleEnabled && (
        <>
          <a
            href={`/api/auth/google?role=${role}`}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-sm transition hover:bg-slate-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Continue with Google
          </a>
          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 shrink text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Or
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>
        </>
      )}

      {/* Primary Switcher: Login vs Create Account */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
        {(
          [
            { id: "LOGIN", label: "Login" },
            { id: "SIGNUP", label: "Create Account" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              setError(null);
            }}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              tab === item.id
                ? "bg-white text-brand-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ==================== LOGIN TAB ==================== */}
      {tab === "LOGIN" && (
        <div className="space-y-4">
          {providers.otpEnabled && (
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  setLoginMethod((m) => (m === "PASSWORD" ? "OTP" : "PASSWORD"));
                  setError(null);
                }}
                className="text-xs font-bold text-brand-600 hover:underline"
              >
                {loginMethod === "PASSWORD"
                  ? `Use ${providers.otpChannel === "whatsapp" ? "WhatsApp" : "SMS"} OTP instead`
                  : "Use Mobile/Email & Password instead"}
              </button>
            </div>
          )}

          {loginMethod === "PASSWORD" ? (
            <form onSubmit={handlePasswordLogin} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Mobile Number or Gmail
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white px-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-200">
                  <User className="mr-2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="10-digit mobile or name@gmail.com"
                    className="w-full py-2.5 text-sm text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Password</label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white px-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-200">
                  <Lock className="mr-2 h-4 w-4 text-slate-400" />
                  <input
                    type={showLoginPw ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full py-2.5 text-sm text-slate-900 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPw((v) => !v)}
                    className="text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showLoginPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-700 disabled:opacity-50"
              >
                {loading ? "Signing In..." : "Sign In Securely"}
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-center text-xs text-slate-500">
                New to JustNest?{" "}
                <button
                  type="button"
                  onClick={() => setTab("SIGNUP")}
                  className="font-bold text-brand-600 hover:underline"
                >
                  Create an account
                </button>
              </p>
            </form>
          ) : otpStep === "PHONE" ? (
            <form onSubmit={handleSendLoginOtp} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Mobile Number (India +91)
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white px-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-200">
                  <span className="border-r border-slate-200 pr-2.5 text-sm font-bold text-slate-700">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={otpPhone}
                    onChange={(e) => setOtpPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="10-digit mobile number"
                    className="w-full py-2.5 pl-2.5 text-sm outline-none"
                  />
                  <Phone className="h-4 w-4 text-slate-400" />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || otpPhone.length < 10}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-md hover:bg-brand-700 disabled:opacity-50"
              >
                {loading ? "Sending OTP..." : "Send 6-Digit OTP"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyLoginOtp} className="space-y-3.5">
              {otpNotice && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{otpNotice}</span>
                </div>
              )}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Enter 6-Digit OTP</label>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep("PHONE");
                      setOtpCode("");
                    }}
                    className="text-xs font-semibold text-brand-600 hover:underline"
                  >
                    Change number
                  </button>
                </div>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white px-3 focus-within:border-brand-500">
                  <KeyRound className="mr-2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="• • • • • •"
                    className="w-full py-2.5 text-base font-bold tracking-[0.25em] outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify & Sign In"}
              </button>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Didn&apos;t receive OTP?</span>
                {resendSeconds > 0 ? (
                  <span>Resend in {resendSeconds}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendLoginOtp()}
                    className="inline-flex items-center gap-1 font-bold text-brand-600 hover:underline"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Resend OTP
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      )}

      {/* ==================== CREATE ACCOUNT TAB (Dual Phone + Email OTP) ==================== */}
      {tab === "SIGNUP" &&
        (signupStep === "DETAILS" ? (
          <form onSubmit={handleSendSignupOtps} className="space-y-3">
            {/* Role Selector */}
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { value: "TENANT", label: "Tenant", sub: "Student / Working Pro" },
                  { value: "OWNER", label: "PG Owner", sub: "List & Manage PGs" },
                ] as const
              ).map((item) => {
                const active = role === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setRole(item.value)}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? "border-brand-500 bg-brand-50 text-brand-800 ring-1 ring-brand-500"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-stone-50"
                    }`}
                  >
                    <p className="text-xs font-bold">{item.label}</p>
                    <p className="text-[10px] opacity-75">{item.sub}</p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Full Name *</label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white px-2.5 focus-within:border-brand-500">
                  <User className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Riya Sharma"
                    className="w-full py-2 text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Mobile (+91) *
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white px-2.5 focus-within:border-brand-500">
                  <Phone className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="10-digit mobile"
                    className="w-full py-2 text-xs outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Gmail / Email *
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white px-2.5 focus-within:border-brand-500">
                  <Mail className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full py-2 text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  City (India) *
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white px-2.5 focus-within:border-brand-500">
                  <MapPin className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-transparent py-2 text-xs font-semibold text-slate-800 outline-none"
                  >
                    {POPULAR_INDIAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                College / Office / Locality
              </label>
              <div className="flex items-center rounded-xl border border-slate-300 bg-white px-2.5 focus-within:border-brand-500">
                <Briefcase className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder={role === "OWNER" ? "PG Property Name" : "e.g. DU North Campus / Cyber City"}
                  className="w-full py-2 text-xs outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Create Password *
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white px-2.5 focus-within:border-brand-500">
                  <Lock className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type={showPw ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars, A-Z & 0-9"
                    className="w-full py-2 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="text-slate-400"
                  >
                    {showPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-brand-500"
                />
              </div>
            </div>

            {password.length > 0 && (
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className={hasLength ? "font-semibold text-emerald-700" : "text-slate-400"}>
                  {hasLength ? "✓" : "•"} 8+ characters
                </span>
                <span className={hasLetter ? "font-semibold text-emerald-700" : "text-slate-400"}>
                  {hasLetter ? "✓" : "•"} Letter
                </span>
                <span className={hasDigit ? "font-semibold text-emerald-700" : "text-slate-400"}>
                  {hasDigit ? "✓" : "•"} Number
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-700 disabled:opacity-50"
            >
              {loading
                ? providers.otpEnabled
                  ? "Sending Phone & Email OTPs..."
                  : "Sending Email OTP..."
                : providers.otpEnabled
                ? "Send Phone & Email OTPs"
                : "Send Email Verification OTP"}
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              {providers.otpEnabled
                ? "Both your mobile number and Gmail are verified via 6-digit OTPs before account activation."
                : "Your email is verified via a 6-digit OTP before account activation."}
            </p>
          </form>
        ) : (
          <form onSubmit={handleVerifySignupOtps} className="space-y-4">
            {signupOtpNotice && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{signupOtpNotice}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700">
                {signupPhoneOtpRequired
                  ? "Verify Both Mobile & Email OTPs"
                  : "Verify Email OTP"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSignupStep("DETAILS");
                  setError(null);
                }}
                className="font-semibold text-brand-600 hover:underline"
              >
                Edit details
              </button>
            </div>

            {signupPhoneOtpRequired && (
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Mobile Phone OTP (sent to +91 {phone}) *
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white px-3 focus-within:border-brand-500">
                  <Phone className="mr-2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    autoFocus
                    value={signupPhoneOtp}
                    onChange={(e) => setSignupPhoneOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="6-digit Mobile OTP"
                    className="w-full py-2.5 text-sm font-bold tracking-[0.25em] outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Email OTP (sent to {email}) *
              </label>
              <div className="flex items-center rounded-xl border border-slate-300 bg-white px-3 focus-within:border-brand-500">
                <Mail className="mr-2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  autoFocus={!signupPhoneOtpRequired}
                  value={signupEmailOtp}
                  onChange={(e) => setSignupEmailOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="6-digit Email OTP"
                  className="w-full py-2.5 text-sm font-bold tracking-[0.25em] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={
                loading ||
                (signupPhoneOtpRequired && signupPhoneOtp.length !== 6) ||
                signupEmailOtp.length !== 6
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-700 disabled:opacity-50"
            >
              {loading
                ? "Verifying & Creating Account..."
                : signupPhoneOtpRequired
                ? "Verify Both & Create Account"
                : "Verify Email & Create Account"}
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Didn&apos;t receive a code?</span>
              {signupResendSec > 0 ? (
                <span>Resend in {signupResendSec}s</span>
              ) : (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSendSignupOtps()}
                  className="inline-flex items-center gap-1 font-bold text-brand-600 hover:underline"
                >
                  <RefreshCw className="h-3.5 w-3.5" />{" "}
                  {signupPhoneOtpRequired ? "Resend Both OTPs" : "Resend Email OTP"}
                </button>
              )}
            </div>
          </form>
        ))}
    </div>
  );
}

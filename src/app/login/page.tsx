"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { AuthForm } from "@/components/AuthForm";
import { JustNestLogo } from "@/components/JustNestLogo";

function LoginContent() {
  const router = useRouter();
  const sp = useSearchParams();
  const { user, refreshAuth, logout, showToast } = useApp();

  const defaultRole = sp.get("role") === "OWNER" ? "OWNER" : "TENANT";
  const oauthError = sp.get("error");

  const destinationForRole = (role: string) =>
    role === "ADMIN" ? "/admin" : role === "OWNER" ? "/owner" : "/search";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#e6dac9] bg-[#fffdf9] shadow-xl md:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-[#1e1510] via-[#3a281d] to-[#5e3d28] p-7 text-white md:col-span-5 sm:p-9">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold ring-1 ring-white/25">
              <JustNestLogo className="h-5 w-5" /> JustNest • Pan-India Stays
            </div>
            <h1 className="font-editorial mt-5 text-2xl font-bold leading-tight sm:text-3xl">
              Secure Access to Your JustNest Account.
            </h1>
            <p className="mt-3 text-sm text-[#e6d5c3]">
              Create your profile once with your mobile number, Gmail, city, and a strong
              password — then explore PGs, Apartments &amp; Independent Houses anywhere in India.
            </p>

            <ul className="mt-6 space-y-3 text-xs font-medium text-[#fbf5ee]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#f3c89b]" />
                <span>Salted cryptographic password protection &amp; rate-limited login</span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#f3c89b]" />
                <span>Owner phone numbers stay masked for unauthenticated visitors</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#f3c89b]" />
                <span>Verified PGs, Apartments &amp; Independent Houses across India</span>
              </li>
            </ul>
          </div>

          <p className="mt-8 text-[11px] text-[#e6d5c3]">
            By continuing, you agree to JustNest&apos;s verified community guidelines.
          </p>
        </div>

        {/* Right Auth Panel */}
        <div className="p-7 md:col-span-7 sm:p-9">
          {oauthError && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              Sign-in could not be completed ({oauthError}). Please log in with your credentials below.
            </div>
          )}

          {user ? (
            <div className="flex h-full flex-col justify-center space-y-5">
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <ShieldCheck className="h-4 w-4" /> Authenticated Session
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Welcome back, {user.name}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Mobile: <span className="font-semibold text-slate-800">{user.phone || "—"}</span> • Role:{" "}
                  <span className="font-bold text-brand-600">{user.role}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
                  {user.phoneVerified && (
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                      ✓ Phone Verified
                    </span>
                  )}
                  {user.emailVerified && (
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                      ✓ Email Verified
                    </span>
                  )}
                  {user.email && (
                    <span className="rounded-lg bg-stone-100 px-2.5 py-1">Gmail: {user.email}</span>
                  )}
                  {user.city && (
                    <span className="rounded-lg bg-stone-100 px-2.5 py-1">City: {user.city}</span>
                  )}
                  {user.occupation && (
                    <span className="rounded-lg bg-stone-100 px-2.5 py-1">{user.occupation}</span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={destinationForRole(user.role)}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700"
                >
                  Continue to{" "}
                  {user.role === "ADMIN"
                    ? "Admin Panel"
                    : user.role === "OWNER"
                    ? "Owner Dashboard"
                    : "PG Search"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-stone-50"
                >
                  Switch Account / Logout
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Sign In or Create Account
              </h2>
              <p className="mb-5 mt-1 text-xs text-slate-500">
                Your details are stored securely so you can access shortlists, visits, and PG listings anytime.
              </p>
              <AuthForm
                defaultRole={defaultRole}
                onSuccess={async (loggedInUser) => {
                  await refreshAuth();
                  showToast(`Welcome, ${loggedInUser.name}!`);
                  router.push(destinationForRole(loggedInUser.role));
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-slate-500">Loading login...</div>}>
      <LoginContent />
    </Suspense>
  );
}

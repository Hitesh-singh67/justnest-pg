"use client";

import React from "react";
import { X } from "lucide-react";
import type { SessionUser, UserRole } from "@/lib/types";
import { AuthForm } from "./AuthForm";

interface Props {
  open: boolean;
  defaultRole?: UserRole;
  reason?: string;
  onClose: () => void;
  onSuccess: (user: SessionUser) => void;
}

export function OtpLoginModal({
  open,
  defaultRole = "TENANT",
  reason,
  onClose,
  onSuccess,
}: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-indigo-950/15 bg-gradient-to-r from-[#0f172a] via-[#1e1b4b] to-brand-600 px-6 py-4 text-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              JustNest • Secure Account
            </p>
            <h2 className="text-lg font-bold">Sign In or Create Account</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
            aria-label="Close login modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <AuthForm
            defaultRole={defaultRole}
            reason={reason}
            onSuccess={onSuccess}
          />
        </div>
      </div>
    </div>
  );
}

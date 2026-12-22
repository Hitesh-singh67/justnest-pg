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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a120d]/65 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#e6dac9] bg-[#fffdf9] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e6dac9]/20 bg-gradient-to-r from-[#1e1510] via-[#3a281d] to-brand-600 px-6 py-4 text-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#f3c89b]">
              JustNest • Secure Account
            </p>
            <h2 className="font-editorial text-xl font-bold">Sign In or Create Account</h2>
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

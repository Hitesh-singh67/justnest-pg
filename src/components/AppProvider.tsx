"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { SessionUser, UserRole } from "@/lib/types";
import { OtpLoginModal } from "./OtpLoginModal";
import { CompareBar } from "./CompareBar";

interface AppContextValue {
  user: SessionUser | null;
  authLoading: boolean;
  shortlistIds: string[];
  compareIds: string[];
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
  toggleShortlist: (pgId: string) => Promise<void>;
  toggleCompare: (pgId: string) => void;
  clearCompare: () => void;
  openLoginModal: (preferredRole?: UserRole, reason?: string) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

const COMPARE_KEY = "justnest_compare_pg_ids";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginRole, setLoginRole] = useState<UserRole>("TENANT");
  const [loginReason, setLoginReason] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  const refreshAuth = useCallback(async () => {
    setAuthLoading(true);
    try {
      const [meRes, slRes] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/shortlist", { cache: "no-store" }),
      ]);
      const meData = await meRes.json();
      setUser(meData.user ?? null);
      if (slRes.ok) {
        const slData = await slRes.json();
        setShortlistIds(slData.ids ?? []);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
    try {
      const saved = localStorage.getItem(COMPARE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCompareIds(parsed.slice(0, 3));
      }
    } catch {
      // ignore localStorage error
    }
  }, [refreshAuth]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setShortlistIds([]);
    showToast("Logged out of JustNest.");
  }, [showToast]);

  const openLoginModal = useCallback((preferredRole: UserRole = "TENANT", reason?: string) => {
    setLoginRole(preferredRole);
    setLoginReason(reason);
    setLoginOpen(true);
  }, []);

  const toggleShortlist = useCallback(
    async (pgId: string) => {
      if (!user) {
        openLoginModal("TENANT", "Login with your mobile OTP to save PGs to your shortlist.");
        return;
      }
      const res = await fetch("/api/shortlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pgId }),
      });
      if (res.ok) {
        const data = await res.json();
        setShortlistIds(data.ids ?? []);
        showToast(data.shortlisted ? "Added to your shortlist!" : "Removed from shortlist.");
      } else {
        showToast("Could not update shortlist.");
      }
    },
    [user, openLoginModal, showToast]
  );

  const toggleCompare = useCallback(
    (pgId: string) => {
      setCompareIds((prev) => {
        let next: string[];
        if (prev.includes(pgId)) {
          next = prev.filter((id) => id !== pgId);
          showToast("Removed from comparison.");
        } else if (prev.length >= 3) {
          showToast("You can compare up to 3 PGs at once.");
          return prev;
        } else {
          next = [...prev, pgId];
          showToast(`Added to compare (${next.length}/3 PGs).`);
        }
        try {
          localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    try {
      localStorage.removeItem(COMPARE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        shortlistIds,
        compareIds,
        refreshAuth,
        logout,
        toggleShortlist,
        toggleCompare,
        clearCompare,
        openLoginModal,
        toast,
        showToast,
      }}
    >
      {children}
      <CompareBar />
      <OtpLoginModal
        open={loginOpen}
        defaultRole={loginRole}
        reason={loginReason}
        onClose={() => setLoginOpen(false)}
        onSuccess={async (loggedInUser) => {
          setUser(loggedInUser);
          setLoginOpen(false);
          await refreshAuth();
          showToast(`Welcome, ${loggedInUser.name}!`);
        }}
      />
      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-xl md:bottom-6">
          {toast}
        </div>
      )}
    </AppContext.Provider>
  );
}

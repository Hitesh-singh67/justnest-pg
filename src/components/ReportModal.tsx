"use client";

import React, { useState } from "react";
import { Flag, X } from "lucide-react";
import { useApp } from "./AppProvider";

const REASONS = [
  "Not a residential rental (Plot / Commercial / For Sale)",
  "Wrong rent or hidden deposit charges",
  "Room / unit availability mismatch",
  "Misleading or fake photos",
  "Owner unreachable / broker pretending to be owner",
];

export function ReportModal({
  pgId,
  pgTitle,
  open,
  onClose,
}: {
  pgId: string;
  pgTitle: string;
  open: boolean;
  onClose: () => void;
}) {
  const { user, openLoginModal, showToast } = useApp();
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      onClose();
      openLoginModal("TENANT", "Login with Phone OTP to report a listing.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pgId, reason, details }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit report");
        return;
      }
      showToast("Report submitted to JustNest Admin team.");
      setDetails("");
      onClose();
    } catch {
      setError("Network error submitting report.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2 text-rose-600">
            <Flag className="h-5 w-5" />
            <h3 className="text-base font-bold text-slate-900">Report Property Listing</h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1 hover:bg-slate-100">
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <p className="text-xs text-slate-500">
            Reporting: <strong className="text-slate-800">{pgTitle}</strong>
          </p>
          {error && (
            <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</div>
          )}
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Reason</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
            >
              {REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              Additional Details
            </label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Explain what seemed inaccurate or non-PG..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Report to Admin"}
          </button>
        </form>
      </div>
    </div>
  );
}

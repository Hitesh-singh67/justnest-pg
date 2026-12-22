"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Ban, CheckCircle2, Flag, ShieldAlert, ShieldCheck, XCircle } from "lucide-react";
import type { ListingReportDTO, PgListingDTO } from "@/lib/types";
import { useApp } from "@/components/AppProvider";
import { EmptyState, ErrorState, PgCardSkeleton } from "@/components/ui/States";

export default function AdminPanelPage() {
  const { user, openLoginModal, showToast } = useApp();
  const [tab, setTab] = useState<"QUEUE" | "ALL" | "REPORTS">("QUEUE");
  const [listings, setListings] = useState<PgListingDTO[]>([]);
  const [reports, setReports] = useState<ListingReportDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});

  const loadAdmin = useCallback(async () => {
    if (!user || user.role !== "ADMIN") {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load Admin Panel");
      const data = await res.json();
      setListings(data.listings ?? []);
      setReports(data.reports ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  async function handleVerify(
    pgId: string,
    action: "APPROVE" | "REJECT" | "SUSPEND",
    isFieldVerified = true
  ) {
    const res = await fetch(`/api/admin/listings/${pgId}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        isFieldVerified,
        notes: notesMap[pgId] || undefined,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setListings((prev) => prev.map((p) => (p.id === pgId ? data.pg : p)));
      showToast(
        action === "APPROVE"
          ? "PG verified & published LIVE!"
          : action === "REJECT"
          ? "Listing rejected."
          : "Listing suspended."
      );
    } else {
      showToast("Moderation action failed.");
    }
  }

  async function handleReport(
    reportId: string,
    status: "RESOLVED" | "DISMISSED",
    suspendListing = false
  ) {
    const res = await fetch(`/api/admin/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        resolution: suspendListing
          ? "Report confirmed — PG listing suspended"
          : status === "RESOLVED"
          ? "Verified & resolved with PG owner"
          : "Dismissed after review",
        suspendListing,
      }),
    });
    if (res.ok) {
      await loadAdmin();
      showToast(suspendListing ? "Report resolved & listing suspended." : `Report marked ${status}.`);
    }
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-12 w-12 text-brand-500" />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">JustNest Admin Panel</h1>
          <p className="mt-2 text-sm text-slate-600">
            Verify residential property listings (PGs, Apartments &amp; Independent Houses), approve
            pending homes to go live, and moderate tenant reports.
          </p>
          <button
            type="button"
            onClick={() =>
              openLoginModal("ADMIN", "Sign in with Admin account (choose JUST NOW Admin in Quick Sample Accounts).")
            }
            className="mt-6 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white hover:bg-brand-600"
          >
            Login as Admin
          </button>
        </div>
      </div>
    );
  }

  const pendingListings = listings.filter((l) => l.status === "PENDING_VERIFICATION");
  const openReports = reports.filter((r) => r.status === "OPEN" || r.status === "UNDER_REVIEW");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Trust &amp; Verification Governance
        </p>
        <h1 className="font-editorial text-2xl font-bold text-[#201814]">Admin Verification &amp; Reports</h1>
      </div>

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
          <p className="text-xs font-semibold text-amber-800">Pending Verification</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-900">{pendingListings.length}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-xs font-semibold text-emerald-800">Live Verified Homes</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-900">
            {listings.filter((l) => l.status === "LIVE").length}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4">
          <p className="text-xs font-semibold text-rose-800">Open Reports</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-900">{openReports.length}</p>
        </div>
        <div className="rounded-2xl border border-[#e6dac9] bg-[#fffdf9] p-4">
          <p className="text-xs font-semibold text-[#786557]">Total Submitted Homes</p>
          <p className="mt-1 text-2xl font-extrabold text-[#201814]">{listings.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-[#e6dac9] pb-3">
        <button
          type="button"
          onClick={() => setTab("QUEUE")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            tab === "QUEUE" ? "bg-[#261b15] text-white" : "bg-[#fffdf9] text-[#201814] ring-1 ring-[#e6dac9]"
          }`}
        >
          Verification Queue ({pendingListings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("ALL")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            tab === "ALL" ? "bg-[#261b15] text-white" : "bg-[#fffdf9] text-[#201814] ring-1 ring-[#e6dac9]"
          }`}
        >
          All Listings ({listings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("REPORTS")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            tab === "REPORTS" ? "bg-[#261b15] text-white" : "bg-[#fffdf9] text-[#201814] ring-1 ring-[#e6dac9]"
          }`}
        >
          Reports ({reports.length})
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <PgCardSkeleton />
          <PgCardSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadAdmin} />
      ) : tab === "QUEUE" ? (
        pendingListings.length === 0 ? (
          <EmptyState
            title="Verification queue is clear!"
            description="All submitted PG listings have been reviewed. Newly submitted PGs appear here before going live."
          />
        ) : (
          <div className="space-y-4">
            {pendingListings.map((pg) => (
              <div key={pg.id} className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        PENDING VERIFICATION
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        PropertyType: {pg.propertyType}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-extrabold text-slate-900">{pg.title}</h3>
                    <p className="text-xs text-slate-500">
                      {pg.address} • Owner: {pg.ownerName} ({pg.ownerPhone})
                    </p>
                    <p className="mt-2 text-sm text-slate-700">{pg.description}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      {pg.sharingOptions.map((s) => (
                        <span key={s.id} className="rounded-lg bg-slate-100 px-2 py-1 font-semibold">
                          {s.sharingType}: ₹{s.monthlyRent}/mo ({s.availableBeds}/{s.totalBeds} beds)
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={notesMap[pg.id] || ""}
                    onChange={(e) => setNotesMap((m) => ({ ...m, [pg.id]: e.target.value }))}
                    placeholder="Admin verification note or rejection reason..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-brand-500"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleVerify(pg.id, "APPROVE", true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Approve &amp; Go Live (Verified)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVerify(pg.id, "REJECT", false)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : tab === "ALL" ? (
        <div className="space-y-3">
          {listings.map((pg) => (
            <div
              key={pg.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      pg.status === "LIVE"
                        ? "bg-emerald-50 text-emerald-700"
                        : pg.status === "PENDING_VERIFICATION"
                        ? "bg-amber-50 text-amber-800"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {pg.status}
                  </span>
                  {pg.isFieldVerified && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                      <ShieldCheck className="h-3.5 w-3.5" /> Field Verified
                    </span>
                  )}
                  <span className="text-xs font-bold text-slate-500">{pg.city}</span>
                </div>
                <p className="mt-1 text-sm font-extrabold text-slate-900">{pg.title}</p>
              </div>
              <div className="flex gap-2">
                {pg.status !== "LIVE" && (
                  <button
                    type="button"
                    onClick={() => handleVerify(pg.id, "APPROVE", true)}
                    className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Approve Live
                  </button>
                )}
                {pg.status === "LIVE" && (
                  <button
                    type="button"
                    onClick={() => handleVerify(pg.id, "SUSPEND", false)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                  >
                    <Ban className="h-3.5 w-3.5" /> Suspend
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState title="No reports filed" description="Tenant-reported listings appear here." />
      ) : (
        <div className="space-y-3">
          {reports.map((rep) => (
            <div key={rep.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Flag className="h-4 w-4 text-rose-500" />
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                      {rep.status}
                    </span>
                    <span className="text-xs font-bold text-slate-500">{rep.pgCity}</span>
                  </div>
                  <h4 className="mt-1.5 text-base font-extrabold text-slate-900">{rep.pgTitle}</h4>
                  <p className="text-xs font-semibold text-rose-700">Reason: {rep.reason}</p>
                  {rep.details && <p className="mt-1 text-sm text-slate-600">{rep.details}</p>}
                  <p className="mt-1 text-[11px] text-slate-400">Reported by {rep.reporterName}</p>
                  {rep.adminResolution && (
                    <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                      Resolution: {rep.adminResolution}
                    </p>
                  )}
                </div>

                {rep.status === "OPEN" && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleReport(rep.id, "RESOLVED", false)}
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Mark Resolved
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReport(rep.id, "RESOLVED", true)}
                      className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Suspend PG
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReport(rep.id, "DISMISSED", false)}
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

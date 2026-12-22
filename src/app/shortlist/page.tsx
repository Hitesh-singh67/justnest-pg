"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, Heart, MapPin, Phone } from "lucide-react";
import type { PgListingDTO, VisitRequestDTO } from "@/lib/types";
import { useApp } from "@/components/AppProvider";
import { PgCard } from "@/components/PgCard";
import { EmptyState, ErrorState, SearchGridSkeleton } from "@/components/ui/States";

const VISIT_BADGE: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-800 ring-amber-200",
  CONFIRMED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  COMPLETED: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  CANCELLED: "bg-rose-50 text-rose-700 ring-rose-200",
};

export default function ShortlistPage() {
  const { user, shortlistIds, openLoginModal } = useApp();
  const [tab, setTab] = useState<"SHORTLIST" | "VISITS">("SHORTLIST");
  const [pgs, setPgs] = useState<PgListingDTO[]>([]);
  const [visits, setVisits] = useState<VisitRequestDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [slRes, vRes] = await Promise.all([
        fetch("/api/shortlist", { cache: "no-store" }),
        fetch("/api/visits", { cache: "no-store" }),
      ]);
      if (!slRes.ok) throw new Error("Could not load shortlist");
      const slData = await slRes.json();
      setPgs(slData.pgs ?? []);
      if (vRes.ok) {
        const vData = await vRes.json();
        setVisits(vData.visits ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch saved PGs");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [user, shortlistIds.length]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Tenant Workspace
          </p>
          <h1 className="font-editorial flex items-center gap-2 text-2xl font-bold text-[#201814]">
            <Heart className="h-6 w-6 fill-coral-500 text-coral-500" /> Shortlist &amp; My Visits
          </h1>
        </div>
        <Link
          href="/search"
          className="rounded-xl border border-[#e6dac9] bg-[#fffdf9] px-4 py-2 text-xs font-bold text-[#201814] hover:bg-[#fbf5ee]"
        >
          Explore More Homes
        </Link>
      </div>

      {!user ? (
        <div className="rounded-2xl border border-[#e6dac9] bg-[#fffdf9] p-10 text-center shadow-sm">
          <Phone className="mx-auto h-10 w-10 text-brand-500" />
          <h2 className="font-editorial mt-3 text-xl font-bold text-[#201814]">
            Login to view your Shortlist &amp; Scheduled Visits
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#786557]">
            Sync your favourite PGs, Apartments &amp; Independent Houses across India, unlock owner
            phone numbers, and track your visit requests.
          </p>
          <button
            type="button"
            onClick={() =>
              openLoginModal("TENANT", "Sign in to access your shortlist and scheduled PG visits.")
            }
            className="mt-5 rounded-xl bg-[#261b15] px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-600"
          >
            Login / Sign Up
          </button>
        </div>
      ) : (
        <>
          <div className="mb-6 flex gap-2 border-b border-[#e6dac9] pb-3">
            <button
              type="button"
              onClick={() => setTab("SHORTLIST")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                tab === "SHORTLIST"
                  ? "bg-brand-500 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200"
              }`}
            >
              <Heart className="h-3.5 w-3.5" /> Shortlisted Homes ({pgs.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("VISITS")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                tab === "VISITS"
                  ? "bg-brand-500 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200"
              }`}
            >
              <CalendarCheck className="h-3.5 w-3.5" /> My Scheduled Visits ({visits.length})
            </button>
          </div>

          {loading ? (
            <SearchGridSkeleton count={3} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : tab === "SHORTLIST" ? (
            pgs.length === 0 ? (
              <EmptyState
                title="Your PG shortlist is empty"
                description="Tap the heart icon on any Delhi NCR PG to save it here for quick comparison."
                actionLabel="Find PGs Now"
                onAction={() => (window.location.href = "/search")}
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {pgs.map((pg) => (
                  <PgCard key={pg.id} pg={pg} />
                ))}
              </div>
            )
          ) : visits.length === 0 ? (
            <EmptyState
              title="No PG visits scheduled yet"
              description="Open any verified PG and click 'Book a Free Visit' to schedule a tour."
              actionLabel="Browse Verified PGs"
              onAction={() => (window.location.href = "/search")}
            />
          ) : (
            <div className="space-y-3">
              {visits.map((v) => (
                <div
                  key={v.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                          VISIT_BADGE[v.status] || VISIT_BADGE.PENDING
                        }`}
                      >
                        {v.status}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-medium text-slate-500">
                        <MapPin className="h-3 w-3" /> {v.pgCity}
                      </span>
                    </div>
                    <Link
                      href={`/pg/${v.pgSlug}`}
                      className="mt-1.5 block text-base font-extrabold text-slate-900 hover:text-brand-600"
                    >
                      {v.pgTitle}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {new Date(v.preferredDate).toLocaleDateString("en-IN")} • {v.preferredSlot}
                      {v.sharingType ? ` • ${v.sharingType.replace("_", " ")} Sharing` : ""}
                    </p>
                    {v.ownerNote && (
                      <p className="mt-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
                        Owner Note: {v.ownerNote}
                      </p>
                    )}
                  </div>
                  <Link
                    href={`/pg/${v.pgSlug}`}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    View PG
                  </Link>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  Building2,
  CalendarCheck,
  Check,
  Edit3,
  Phone,
  PlusCircle,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import type { LeadDTO, PgListingDTO, VisitRequestDTO } from "@/lib/types";
import { useApp } from "@/components/AppProvider";
import { OwnerPgForm } from "@/components/OwnerPgForm";
import { EmptyState, ErrorState, PgCardSkeleton } from "@/components/ui/States";

const STATUS_STYLE: Record<string, string> = {
  LIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  PENDING_VERIFICATION: "bg-amber-50 text-amber-800 ring-amber-200",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-200",
  SUSPENDED: "bg-slate-200 text-slate-700 ring-slate-300",
};

export default function OwnerDashboardPage() {
  const { user, openLoginModal, showToast } = useApp();
  const [tab, setTab] = useState<"LISTINGS" | "ADD" | "VISITS" | "LEADS">("LISTINGS");
  const [listings, setListings] = useState<PgListingDTO[]>([]);
  const [visits, setVisits] = useState<VisitRequestDTO[]>([]);
  const [leads, setLeads] = useState<LeadDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingPg, setEditingPg] = useState<PgListingDTO | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!user || (user.role !== "OWNER" && user.role !== "ADMIN")) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/owner/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error("Could not load Owner Dashboard");
      const data = await res.json();
      setListings(data.listings ?? []);
      setVisits(data.visits ?? []);
      setLeads(data.leads ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleQuickBedChange(pg: PgListingDTO, optionId: string, delta: number) {
    const updatedOptions = pg.sharingOptions.map((o) => {
      if (o.id !== optionId) return o;
      const nextBeds = Math.min(o.totalBeds, Math.max(0, o.availableBeds + delta));
      return { ...o, availableBeds: nextBeds };
    });

    const res = await fetch(`/api/pgs/${pg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sharingOptions: updatedOptions }),
    });
    if (res.ok) {
      const data = await res.json();
      setListings((prev) => prev.map((item) => (item.id === pg.id ? data.pg : item)));
      showToast("Bed availability updated!");
    } else {
      showToast("Failed to update beds.");
    }
  }

  async function handleVisitAction(visitId: string, status: "CONFIRMED" | "COMPLETED" | "CANCELLED") {
    const res = await fetch(`/api/visits/${visitId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setVisits((prev) => prev.map((v) => (v.id === visitId ? data.visit : v)));
      showToast(`Visit marked ${status}.`);
    }
  }

  if (!user || (user.role !== "OWNER" && user.role !== "ADMIN")) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-[#e6dac9] bg-[#fffdf9] p-8 shadow-sm">
          <Building2 className="mx-auto h-12 w-12 text-brand-500" />
          <h1 className="font-editorial mt-4 text-2xl font-bold text-[#201814]">Property Owner Dashboard</h1>
          <p className="mt-2 text-sm text-[#786557]">
            List your PG, Apartment, or Independent House, update vacant rooms/units in real time,
            and manage tenant visits &amp; leads.
          </p>
          <button
            type="button"
            onClick={() =>
              openLoginModal("OWNER", "Sign in as a Property Owner to manage your listings.")
            }
            className="mt-6 rounded-xl bg-[#261b15] px-6 py-3 text-sm font-bold text-white hover:bg-brand-600"
          >
            Sign In as Property Owner
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Owner Workspace • {user.name}
          </p>
          <h1 className="font-editorial text-2xl font-bold text-[#201814]">Manage Your Properties &amp; Leads</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingPg(null);
            setTab("ADD");
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#261b15] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-600"
        >
          <PlusCircle className="h-4 w-4" /> Add Property
        </button>
      </div>

      {/* KPI Cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-[#e6dac9] bg-[#fffdf9] p-4">
          <p className="text-xs font-semibold text-[#786557]">Your Properties</p>
          <p className="mt-1 text-2xl font-extrabold text-[#201814]">{listings.length}</p>
        </div>
        <div className="rounded-2xl border border-[#e6dac9] bg-[#fffdf9] p-4">
          <p className="text-xs font-semibold text-[#786557]">Vacant Beds / Units</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">
            {listings.reduce((s, p) => s + p.totalAvailableBeds, 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e6dac9] bg-[#fffdf9] p-4">
          <p className="text-xs font-semibold text-[#786557]">Visit Requests</p>
          <p className="mt-1 text-2xl font-extrabold text-brand-600">{visits.length}</p>
        </div>
        <div className="rounded-2xl border border-[#e6dac9] bg-[#fffdf9] p-4">
          <p className="text-xs font-semibold text-[#786557]">Tenant Leads</p>
          <p className="mt-1 text-2xl font-extrabold text-coral-500">{leads.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-[#e6dac9] pb-3">
        {[
          { id: "LISTINGS", label: `My Properties (${listings.length})`, icon: BedDouble },
          { id: "ADD", label: editingPg ? "Edit Property" : "Add Property", icon: PlusCircle },
          { id: "VISITS", label: `Visit Requests (${visits.length})`, icon: CalendarCheck },
          { id: "LEADS", label: `Leads (${leads.length})`, icon: Users },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === t.id
                ? "bg-[#261b15] text-white shadow-sm"
                : "bg-[#fffdf9] text-[#786557] ring-1 ring-[#e6dac9] hover:bg-[#fbf5ee]"
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <PgCardSkeleton />
          <PgCardSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadDashboard} />
      ) : tab === "ADD" ? (
        <OwnerPgForm
          editingPg={editingPg}
          onCancel={() => {
            setEditingPg(null);
            setTab("LISTINGS");
          }}
          onSaved={(saved) => {
            setListings((prev) => {
              const exists = prev.some((p) => p.id === saved.id);
              return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
            });
            setEditingPg(null);
            setTab("LISTINGS");
            showToast(
              editingPg
                ? "Property updated!"
                : "Property submitted! Approve it in Admin Panel to go live on Search."
            );
          }}
        />
      ) : tab === "LISTINGS" ? (
        listings.length === 0 ? (
          <EmptyState
            title="No properties listed yet"
            description="Submit your first PG, Apartment, or Independent House anywhere in India."
            actionLabel="Add Your First Property"
            onAction={() => setTab("ADD")}
          />
        ) : (
          <div className="space-y-4">
            {listings.some((p) => p.status === "PENDING_VERIFICATION") && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                <span>
                  <strong>Pending Verification:</strong> Newly submitted listings stay hidden from
                  public search until verified in the Admin Panel.
                </span>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="rounded-lg bg-amber-800 px-3 py-1 font-bold text-white hover:bg-amber-900"
                  >
                    Approve in Admin Panel →
                  </Link>
                )}
              </div>
            )}
            {listings.map((pg) => (
              <div
                key={pg.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                          STATUS_STYLE[pg.status] || STATUS_STYLE.PENDING_VERIFICATION
                        }`}
                      >
                        {pg.status.replace("_", " ")}
                      </span>
                      {pg.isFieldVerified && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                          <ShieldCheck className="h-3.5 w-3.5" /> Field Verified
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">{pg.title}</h3>
                    <p className="text-xs text-slate-500">
                      {pg.locality}, {pg.city} • Deposit ₹{pg.securityDeposit.toLocaleString("en-IN")}
                    </p>
                    {pg.rejectionReason && (
                      <p className="mt-1 text-xs font-semibold text-rose-600">
                        Admin note: {pg.rejectionReason}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPg(pg);
                        setTab("ADD");
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit PG
                    </button>
                    {pg.status === "LIVE" && (
                      <Link
                        href={`/pg/${pg.slug}`}
                        className="rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700"
                      >
                        View Live
                      </Link>
                    )}
                  </div>
                </div>

                {/* Inline Bed Availability Controls */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {pg.sharingOptions.map((opt) => (
                    <div
                      key={opt.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-800">
                          {opt.sharingType.replace("_", " ")} • ₹{opt.monthlyRent.toLocaleString("en-IN")}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {opt.availableBeds} / {opt.totalBeds} beds vacant
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleQuickBedChange(pg, opt.id, -1)}
                          className="h-7 w-7 rounded-lg border border-slate-300 bg-white text-sm font-bold hover:bg-slate-100"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickBedChange(pg, opt.id, 1)}
                          className="h-7 w-7 rounded-lg border border-slate-300 bg-white text-sm font-bold hover:bg-slate-100"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : tab === "VISITS" ? (
        visits.length === 0 ? (
          <EmptyState
            title="No visit requests yet"
            description="When tenants schedule visits to your PGs, they appear here."
          />
        ) : (
          <div className="space-y-3">
            {visits.map((v) => (
              <div
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                    {v.status}
                  </span>
                  <h4 className="mt-1 text-sm font-extrabold text-slate-900">{v.pgTitle}</h4>
                  <p className="text-xs text-slate-600">
                    Tenant: <strong>{v.tenantName}</strong> ({v.tenantPhone}) •{" "}
                    {new Date(v.preferredDate).toLocaleDateString("en-IN")} • {v.preferredSlot}
                  </p>
                  {v.message && <p className="mt-1 text-xs italic text-slate-500">&ldquo;{v.message}&rdquo;</p>}
                </div>
                <div className="flex items-center gap-2">
                  {v.status === "PENDING" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleVisitAction(v.id, "CONFIRMED")}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Check className="h-3.5 w-3.5" /> Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVisitAction(v.id, "CANCELLED")}
                        className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600"
                      >
                        <X className="h-3.5 w-3.5" /> Cancel
                      </button>
                    </>
                  )}
                  {v.status === "CONFIRMED" && (
                    <button
                      type="button"
                      onClick={() => handleVisitAction(v.id, "COMPLETED")}
                      className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Mark Visited
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : leads.length === 0 ? (
        <EmptyState
          title="No leads yet"
          description="Leads are recorded when logged-in tenants book visits or unlock your phone number."
        />
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                  {lead.source.replace("_", " ")}
                </span>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {lead.tenantName} — <span className="text-brand-600">{lead.tenantPhone}</span>
                </p>
                <p className="text-xs text-slate-500">
                  {lead.pgTitle} • {lead.note}
                </p>
              </div>
              <a
                href={`tel:${lead.tenantPhone}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white"
              >
                <Phone className="h-3.5 w-3.5" /> Call Tenant
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

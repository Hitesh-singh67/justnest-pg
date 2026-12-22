"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, GitCompareArrows, Plus, ShieldCheck, X } from "lucide-react";
import type { PgListingDTO } from "@/lib/types";
import { useApp } from "@/components/AppProvider";
import { EmptyState, ErrorState, PgCardSkeleton } from "@/components/ui/States";

function CompareContent() {
  const sp = useSearchParams();
  const { compareIds, toggleCompare, clearCompare } = useApp();
  const [pgs, setPgs] = useState<PgListingDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const idsParam = sp.get("ids");
  const activeIds = idsParam
    ? idsParam.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3)
    : compareIds;

  useEffect(() => {
    async function load() {
      if (activeIds.length === 0) {
        setPgs([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/pgs?ids=${activeIds.join(",")}`, { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load comparison");
        const data = await res.json();
        setPgs(data.pgs ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error loading PGs");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [activeIds.join(",")]);

  const rows: Array<{ label: string; render: (pg: PgListingDTO) => React.ReactNode }> = [
    {
      label: "Property Category",
      render: (pg) =>
        pg.propertyType === "APARTMENT"
          ? "Apartment / Flat"
          : pg.propertyType === "INDEPENDENT_HOUSE"
          ? "Independent House"
          : "PG & Co-Living",
    },
    {
      label: "City & Locality",
      render: (pg) => `${pg.locality}, ${pg.city}`,
    },
    {
      label: "Preferred Residents",
      render: (pg) =>
        pg.gender === "BOYS"
          ? "Boys / Men"
          : pg.gender === "GIRLS"
          ? "Girls / Women"
          : pg.gender === "CO_LIVING"
          ? "Co-Living"
          : pg.gender === "FAMILY"
          ? "Family / Pros"
          : "Anyone",
    },
    {
      label: "Starting Rent",
      render: (pg) => (
        <span className="font-extrabold text-brand-700">
          ₹{pg.startingRent.toLocaleString("en-IN")}/mo
        </span>
      ),
    },
    {
      label: "Sharing Rent Breakdown",
      render: (pg) => (
        <div className="space-y-1">
          {pg.sharingOptions.map((s) => (
            <div key={s.id} className="text-xs">
              <strong>{s.sharingType.replace("_", " ")}:</strong> ₹{s.monthlyRent.toLocaleString("en-IN")} ({s.availableBeds} left)
            </div>
          ))}
        </div>
      ),
    },
    {
      label: "Security Deposit",
      render: (pg) => `₹${pg.securityDeposit.toLocaleString("en-IN")}`,
    },
    {
      label: "Nearest College / Office",
      render: (pg) => `${pg.distanceToLandmarkKm} km to ${pg.nearestCollegeOrOffice}`,
    },
    {
      label: "Food Included",
      render: (pg) => (pg.foodIncluded ? `Yes (${pg.foodType})` : "No / Optional"),
    },
    {
      label: "AC Rooms",
      render: (pg) => (pg.ac ? <Check className="h-4 w-4 text-emerald-600" /> : "Non-AC"),
    },
    {
      label: "High-Speed WiFi",
      render: (pg) => (pg.wifi ? <Check className="h-4 w-4 text-emerald-600" /> : "No"),
    },
    {
      label: "Attached Washroom",
      render: (pg) => (pg.attachedWashroom ? <Check className="h-4 w-4 text-emerald-600" /> : "Common"),
    },
    {
      label: "Laundry & Parking",
      render: (pg) =>
        `${pg.laundry ? "Laundry" : "No Laundry"} • ${pg.parking ? "Parking" : "No Parking"}`,
    },
    {
      label: "Curfew Time",
      render: (pg) => pg.curfewTime,
    },
    {
      label: "Verification",
      render: (pg) =>
        pg.isFieldVerified ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
            <ShieldCheck className="h-4 w-4" /> Field Verified
          </span>
        ) : (
          "Verified Listing"
        ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Side-by-Side Residence Comparison
          </p>
          <h1 className="font-editorial text-2xl font-bold text-[#201814]">Compare up to 3 Homes</h1>
        </div>
        <div className="flex items-center gap-2">
          {pgs.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="rounded-xl border border-[#e6dac9] bg-[#fffdf9] px-3.5 py-2 text-xs font-bold text-[#786557] hover:bg-[#fbf5ee]"
            >
              Clear Selection
            </button>
          )}
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#261b15] px-4 py-2 text-xs font-bold text-white hover:bg-brand-600"
          >
            <Plus className="h-4 w-4" /> Add Home to Compare
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <PgCardSkeleton />
          <PgCardSkeleton />
          <PgCardSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => window.location.reload()} />
      ) : pgs.length === 0 ? (
        <EmptyState
          title="No residences selected to compare"
          description="Click 'Compare' on up to 3 verified PGs, Apartments, or Independent Houses across India to inspect rent, amenities, and commute side-by-side."
          actionLabel="Browse Verified Homes"
          onAction={() => (window.location.href = "/search")}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e6dac9] bg-[#fffdf9] shadow-sm">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e6dac9] bg-[#fbf5ee]/70">
                <th className="w-48 p-4 text-xs font-bold uppercase tracking-wider text-[#786557]">
                  <div className="flex items-center gap-1.5">
                    <GitCompareArrows className="h-4 w-4 text-brand-500" />
                    Parameter
                  </div>
                </th>
                {pgs.map((pg) => (
                  <th key={pg.id} className="w-64 p-4 align-top">
                    <div className="relative overflow-hidden rounded-xl border border-[#e6dac9] bg-[#fffdf9] p-2.5">
                      <button
                        type="button"
                        onClick={() => toggleCompare(pg.id)}
                        className="absolute right-2 top-2 rounded-full bg-white/90 p-1 text-slate-500 shadow hover:text-rose-600"
                        title="Remove from compare"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <img
                        src={pg.photos[0]}
                        alt={pg.title}
                        className="h-28 w-full rounded-lg object-cover"
                      />
                      <Link
                        href={`/pg/${pg.slug}`}
                        className="mt-2 block line-clamp-2 text-sm font-bold text-slate-900 hover:text-brand-600"
                      >
                        {pg.title}
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-slate-100 last:border-none">
                  <td className="bg-slate-50/40 p-4 text-xs font-bold text-slate-600">{row.label}</td>
                  {pgs.map((pg) => (
                    <td key={pg.id + row.label} className="p-4 text-sm text-slate-800">
                      {row.render(pg)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8">Loading comparison...</div>}>
      <CompareContent />
    </Suspense>
  );
}

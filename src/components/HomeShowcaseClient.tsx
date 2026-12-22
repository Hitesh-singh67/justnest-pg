"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Home, Sparkles, Users } from "lucide-react";
import type { PgListingDTO, PropertyType } from "@/lib/types";
import { PgCard } from "./PgCard";

const FILTER_TABS: Array<{
  id: PropertyType | "ALL";
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "ALL", label: "All Signature", icon: Sparkles },
  { id: "PG", label: "PGs & Co-Living", icon: Users },
  { id: "APARTMENT", label: "Apartments & Flats", icon: Building2 },
  { id: "INDEPENDENT_HOUSE", label: "Independent Houses", icon: Home },
];

export function HomeShowcaseClient({ listings }: { listings: PgListingDTO[] }) {
  const [activeTab, setActiveTab] = useState<PropertyType | "ALL">("ALL");

  const visible =
    activeTab === "ALL"
      ? [
          ...listings.filter((l) => l.propertyType === "APARTMENT").slice(0, 2),
          ...listings.filter((l) => l.propertyType === "INDEPENDENT_HOUSE").slice(0, 2),
          ...listings.filter((l) => l.propertyType === "PG").slice(0, 2),
        ].slice(0, 6)
      : listings.filter((l) => l.propertyType === activeTab).slice(0, 6);

  const viewAllHref =
    activeTab === "ALL" ? "/search?verifiedOnly=true" : `/search?propertyType=${activeTab}`;

  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-600">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Signature Collection
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Curated PGs, Apartments &amp; Independent Houses
          </h2>
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-indigo-100 bg-white p-1.5 shadow-xs">
          {FILTER_TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? "bg-indigo-950 text-white shadow-sm"
                    : "text-slate-600 hover:bg-indigo-50 hover:text-slate-900"
                }`}
              >
                <t.icon className={`h-3.5 w-3.5 ${active ? "text-amber-300" : "text-brand-600"}`} />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-indigo-200 bg-white p-10 text-center">
          <p className="text-base font-extrabold text-slate-900">
            No live properties in this category yet
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
            Submit your PG, Apartment, or Independent House from the Owner Dashboard and approve it
            in the Admin Panel to publish it here.
          </p>
          <Link
            href="/owner"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-950 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-600"
          >
            List Your Property <ArrowRight className="h-3.5 w-3.5 text-amber-300" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((pg) => (
            <PgCard key={pg.id} pg={pg} />
          ))}
        </div>
      )}

      <div className="mt-8 flex justify-center">
        <Link
          href={viewAllHref}
          className="inline-flex items-center gap-2 rounded-2xl border border-indigo-200 bg-white px-6 py-3 text-xs font-extrabold text-slate-900 shadow-sm transition hover:border-brand-600 hover:bg-indigo-950 hover:text-white"
        >
          Explore All {activeTab === "ALL" ? "Verified Residences" : FILTER_TABS.find((t) => t.id === activeTab)?.label}{" "}
          <ArrowRight className="h-4 w-4 text-amber-500" />
        </Link>
      </div>
    </section>
  );
}

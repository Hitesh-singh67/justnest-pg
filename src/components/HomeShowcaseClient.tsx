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
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#b4692e]">
            <Sparkles className="h-3.5 w-3.5 text-[#d99b5f]" /> Signature Collection
          </p>
          <h2 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-[#201814] sm:text-3xl">
            Curated PGs, Apartments &amp; Independent Houses
          </h2>
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#e6dac9] bg-[#fffdf9] p-1.5 shadow-xs">
          {FILTER_TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? "bg-[#261b15] text-white shadow-sm"
                    : "text-[#5c4b40] hover:bg-[#fbf5ee] hover:text-[#201814]"
                }`}
              >
                <t.icon className={`h-3.5 w-3.5 ${active ? "text-[#f3c89b]" : "text-[#b4692e]"}`} />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-[#d6c3ac] bg-[#fffdf9] p-10 text-center">
          <p className="font-editorial text-lg font-bold text-[#201814]">
            No live properties in this category yet
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-[#786557]">
            Submit your PG, Apartment, or Independent House from the Owner Dashboard and approve it
            in the Admin Panel to publish it here.
          </p>
          <Link
            href="/owner"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#261b15] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#b4692e]"
          >
            List Your Property <ArrowRight className="h-3.5 w-3.5 text-[#f3c89b]" />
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
          className="inline-flex items-center gap-2 rounded-2xl border border-[#d6c3ac] bg-[#fffdf9] px-6 py-3 text-xs font-extrabold text-[#261b15] shadow-sm transition hover:border-[#261b15] hover:bg-[#261b15] hover:text-white"
        >
          Explore All {activeTab === "ALL" ? "Verified Residences" : FILTER_TABS.find((t) => t.id === activeTab)?.label}{" "}
          <ArrowRight className="h-4 w-4 text-[#b4692e]" />
        </Link>
      </div>
    </section>
  );
}

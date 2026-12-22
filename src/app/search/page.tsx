"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  LayoutGrid,
  Map as MapIcon,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import type { PgGender, PgListingDTO, PropertyType, SearchFilters, SharingType } from "@/lib/types";
import { SearchBar } from "@/components/SearchBar";
import { FilterSidebar } from "@/components/FilterSidebar";
import { PgCard } from "@/components/PgCard";
import { PgMap } from "@/components/PgMap";
import { EmptyState, ErrorState, SearchGridSkeleton } from "@/components/ui/States";

function parseInitialFilters(sp: URLSearchParams): SearchFilters {
  return {
    q: sp.get("q") || undefined,
    city: sp.get("city") || "All",
    propertyType: (sp.get("propertyType") as PropertyType) || "",
    gender: (sp.get("gender") as PgGender) || "",
    sharing: (sp.get("sharing") as SharingType) || "",
    minRent: sp.get("minRent") ? Number(sp.get("minRent")) : undefined,
    maxRent: sp.get("maxRent") ? Number(sp.get("maxRent")) : undefined,
    foodIncluded: sp.get("foodIncluded") === "true",
    ac: sp.get("ac") === "true",
    wifi: sp.get("wifi") === "true",
    attachedWashroom: sp.get("attachedWashroom") === "true",
    laundry: sp.get("laundry") === "true",
    parking: sp.get("parking") === "true",
    curfew: sp.get("curfew") || "Any",
    maxDistanceKm: sp.get("maxDistanceKm") ? Number(sp.get("maxDistanceKm")) : undefined,
    landmark: sp.get("landmark") || undefined,
    verifiedOnly: sp.get("verifiedOnly") === "true",
    availableNow: sp.get("availableNow") === "true",
    sort: (sp.get("sort") as SearchFilters["sort"]) || "relevance",
  };
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [filters, setFilters] = useState<SearchFilters>(() => parseInitialFilters(searchParams));
  const [pgs, setPgs] = useState<PgListingDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"LIST" | "MAP">("LIST");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [showMapDesktop, setShowMapDesktop] = useState(true);
  const [hoveredPgId, setHoveredPgId] = useState<string | null>(null);

  const buildQueryString = useCallback((f: SearchFilters) => {
    const sp = new URLSearchParams();
    if (f.q) sp.set("q", f.q);
    if (f.city && f.city !== "All") sp.set("city", f.city);
    if (f.propertyType) sp.set("propertyType", f.propertyType);
    if (f.gender) sp.set("gender", f.gender);
    if (f.sharing) sp.set("sharing", f.sharing);
    if (f.minRent) sp.set("minRent", String(f.minRent));
    if (f.maxRent) sp.set("maxRent", String(f.maxRent));
    if (f.foodIncluded) sp.set("foodIncluded", "true");
    if (f.ac) sp.set("ac", "true");
    if (f.wifi) sp.set("wifi", "true");
    if (f.attachedWashroom) sp.set("attachedWashroom", "true");
    if (f.laundry) sp.set("laundry", "true");
    if (f.parking) sp.set("parking", "true");
    if (f.curfew && f.curfew !== "Any") sp.set("curfew", f.curfew);
    if (f.maxDistanceKm) sp.set("maxDistanceKm", String(f.maxDistanceKm));
    if (f.landmark) sp.set("landmark", f.landmark);
    if (f.verifiedOnly) sp.set("verifiedOnly", "true");
    if (f.availableNow) sp.set("availableNow", "true");
    if (f.sort && f.sort !== "relevance") sp.set("sort", f.sort);
    return sp.toString();
  }, []);

  const fetchPgs = useCallback(
    async (f: SearchFilters) => {
      setLoading(true);
      setError(null);
      try {
        const qs = buildQueryString(f);
        const res = await fetch(`/api/pgs?${qs}`, { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to fetch property listings");
        const data = await res.json();
        setPgs(data.pgs ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load residences");
      } finally {
        setLoading(false);
      }
    },
    [buildQueryString]
  );

  useEffect(() => {
    fetchPgs(filters);
  }, [filters, fetchPgs]);

  const updateFilters = (next: SearchFilters) => {
    setFilters(next);
    const qs = buildQueryString(next);
    router.replace(`/search${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  const resetFilters = () => {
    updateFilters({ city: "All", sort: "relevance" });
  };

  const activeChips = useMemo(() => {
    const list: Array<{ label: string; clear: () => void }> = [];
    if (filters.city && filters.city !== "All") {
      list.push({ label: `City: ${filters.city}`, clear: () => updateFilters({ ...filters, city: "All" }) });
    }
    if (filters.propertyType) {
      const names: Record<string, string> = {
        PG: "PG & Co-Living",
        APARTMENT: "Apartments",
        INDEPENDENT_HOUSE: "Independent Houses",
      };
      list.push({
        label: names[filters.propertyType] || filters.propertyType,
        clear: () => updateFilters({ ...filters, propertyType: "" }),
      });
    }
    if (filters.gender) {
      list.push({ label: `For: ${filters.gender.replace("_", " ")}`, clear: () => updateFilters({ ...filters, gender: "" }) });
    }
    if (filters.sharing) {
      list.push({ label: `Config: ${filters.sharing.replace("_", " ")}`, clear: () => updateFilters({ ...filters, sharing: "" }) });
    }
    if (filters.maxRent) {
      list.push({
        label: `Up to ₹${filters.maxRent.toLocaleString("en-IN")}`,
        clear: () => updateFilters({ ...filters, maxRent: undefined }),
      });
    }
    if (filters.q) {
      list.push({ label: `Search: "${filters.q}"`, clear: () => updateFilters({ ...filters, q: undefined }) });
    }
    if (filters.verifiedOnly) {
      list.push({ label: "Field Verified", clear: () => updateFilters({ ...filters, verifiedOnly: false }) });
    }
    if (filters.foodIncluded) {
      list.push({ label: "Meals Included", clear: () => updateFilters({ ...filters, foodIncluded: false }) });
    }
    if (filters.ac) {
      list.push({ label: "AC", clear: () => updateFilters({ ...filters, ac: false }) });
    }
    return list;
  }, [filters]);

  const categoryCounts = useMemo(
    () => ({
      all: pgs.length,
      pg: pgs.filter((p) => p.propertyType === "PG").length,
      apt: pgs.filter((p) => p.propertyType === "APARTMENT").length,
      house: pgs.filter((p) => p.propertyType === "INDEPENDENT_HOUSE").length,
    }),
    [pgs]
  );

  return (
    <div>
      {/* Warm Espresso Search Command Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1a120d] via-[#2e2017] to-[#5e3d28] py-7 text-white">
        <div className="bg-arch-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#f3c89b]">
                <Sparkles className="h-3.5 w-3.5" /> Pan-India Residence Discovery
              </p>
              <h1 className="font-editorial mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
                {loading
                  ? "Curating matching residences..."
                  : `${pgs.length} Verified ${
                      filters.propertyType === "APARTMENT"
                        ? "Apartments & Flats"
                        : filters.propertyType === "INDEPENDENT_HOUSE"
                        ? "Independent Houses & Villas"
                        : filters.propertyType === "PG"
                        ? "PGs & Co-Living Suites"
                        : "Stays & Homes"
                    }${filters.city && filters.city !== "All" ? ` in ${filters.city}` : " Across India"}`}
              </h1>
            </div>

            <div className="hidden items-center gap-2 rounded-2xl bg-white/10 px-3.5 py-2 text-xs backdrop-blur-md sm:flex">
              <ShieldCheck className="h-4 w-4 text-[#f3c89b]" />
              <span>
                <strong>{categoryCounts.pg}</strong> PGs • <strong>{categoryCounts.apt}</strong> Flats •{" "}
                <strong>{categoryCounts.house}</strong> Houses
              </span>
            </div>
          </div>

          <div className="text-[#201814]">
            <SearchBar
              compact
              initialCity={filters.city || "All"}
              initialQuery={filters.q || ""}
              initialPropertyType={filters.propertyType || ""}
              initialGender={filters.gender || ""}
              onSearchSubmit={({ city, q, propertyType, gender }) =>
                updateFilters({
                  ...filters,
                  city,
                  q: q || undefined,
                  propertyType: (propertyType as PropertyType) || "",
                  gender: (gender as PgGender) || "",
                })
              }
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Clean Single Toolbar + Active Filter Chips (No Duplicate Category Pills) */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6dac9] bg-[#fffdf9] px-4 py-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#5c4b40]">
              {activeChips.length > 0 ? "Active Filters:" : "Showing all verified residences"}
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1 rounded-full bg-[#fbf5ee] px-3 py-1 text-[11px] font-bold text-[#9a5420] ring-1 ring-[#e6dac9] hover:bg-[#f3e3ce]"
              >
                {chip.label} <X className="h-3 w-3" />
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6dac9] px-3 py-2 text-xs font-bold text-[#3d2f27] lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#b4692e]" /> Filters
            </button>

            <div className="flex rounded-xl border border-[#e6dac9] p-0.5 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileView("LIST")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                  mobileView === "LIST" ? "bg-[#261b15] text-white" : "text-[#5c4b40]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> List
              </button>
              <button
                type="button"
                onClick={() => setMobileView("MAP")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                  mobileView === "MAP" ? "bg-[#261b15] text-white" : "text-[#5c4b40]"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" /> Map
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowMapDesktop((v) => !v)}
              className={`hidden items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition lg:inline-flex ${
                showMapDesktop
                  ? "border-[#b4692e] bg-[#fbf5ee] text-[#9a5420]"
                  : "border-[#e6dac9] text-[#5c4b40] hover:bg-[#fbf5ee]"
              }`}
            >
              <MapIcon className="h-4 w-4" />
              {showMapDesktop ? "Split Map On" : "Show Map"}
            </button>

            <div className="flex items-center gap-1.5 rounded-xl border border-[#e6dac9] bg-[#f6efe4]/70 px-3 py-2">
              <ArrowUpDown className="h-3.5 w-3.5 text-[#786557]" />
              <select
                value={filters.sort || "relevance"}
                onChange={(e) => updateFilters({ ...filters, sort: e.target.value as SearchFilters["sort"] })}
                aria-label="Sort properties"
                className="bg-transparent text-xs font-bold text-[#201814] outline-none"
              >
                <option value="relevance">Sort: Curated Match</option>
                <option value="rent_asc">Rent: Low to High</option>
                <option value="rent_desc">Rent: High to Low</option>
                <option value="distance_asc">Nearest to Hub / Metro</option>
                <option value="rating_desc">Top Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Split Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Desktop Sidebar */}
          <div className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">
              <FilterSidebar filters={filters} onChange={updateFilters} onReset={resetFilters} />
            </div>
          </div>

          {/* Results Cards */}
          <div
            className={`${
              showMapDesktop ? "lg:col-span-5" : "lg:col-span-9"
            } ${mobileView === "MAP" ? "hidden lg:block" : "block"}`}
          >
            {loading ? (
              <SearchGridSkeleton count={4} />
            ) : error ? (
              <ErrorState message={error} onRetry={() => fetchPgs(filters)} />
            ) : pgs.length === 0 ? (
              <EmptyState actionLabel="Reset All Filters" onAction={resetFilters} />
            ) : (
              <div className={`grid grid-cols-1 gap-5 ${showMapDesktop ? "" : "md:grid-cols-2 xl:grid-cols-3"}`}>
                {pgs.map((pg) => (
                  <PgCard
                    key={pg.id}
                    pg={pg}
                    selectedOnMap={hoveredPgId === pg.id}
                    onHover={setHoveredPgId}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Interactive Map View */}
          {(showMapDesktop || mobileView === "MAP") && (
            <div
              className={`${
                showMapDesktop ? "lg:col-span-4" : "lg:hidden"
              } ${mobileView === "MAP" ? "block" : "hidden lg:block"}`}
            >
              <div className="sticky top-24">
                <PgMap
                  pgs={pgs}
                  activePgId={hoveredPgId}
                  onSelectPg={(id) => setHoveredPgId(id)}
                  heightClass="h-[580px]"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#1e1510]/65 backdrop-blur-sm lg:hidden">
          <div className="h-full w-full max-w-sm overflow-y-auto bg-[#fffdf9] p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-editorial text-base font-bold text-[#201814]">Refine Search</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-xl p-1.5 text-[#5c4b40] hover:bg-[#f6efe4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterSidebar filters={filters} onChange={updateFilters} onReset={resetFilters} />
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-4 w-full rounded-xl bg-[#261b15] py-3 text-sm font-bold text-white"
            >
              Show {pgs.length} Stays
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <SearchGridSkeleton count={6} />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}

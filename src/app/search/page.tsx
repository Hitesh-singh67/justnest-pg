"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, LayoutGrid, Map as MapIcon, SlidersHorizontal, X } from "lucide-react";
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

  const fetchPgs = useCallback(async (f: SearchFilters) => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildQueryString(f);
      const res = await fetch(`/api/pgs?${qs}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch PG listings");
      const data = await res.json();
      setPgs(data.pgs ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load PGs");
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    fetchPgs(filters);
  }, [filters, fetchPgs]);

  const updateFilters = (next: SearchFilters) => {
    setFilters(next);
    const qs = buildQueryString(next);
    router.replace(`/search${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  const resetFilters = () => {
    const clean: SearchFilters = { city: "All", sort: "relevance" };
    updateFilters(clean);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Top Search Bar */}
      <div className="mb-5">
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

      {/* Results Toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div>
          <h1 className="text-base font-extrabold text-[#082220] sm:text-lg">
            {loading
              ? "Searching Verified Stays..."
              : `${pgs.length} Verified ${
                  filters.propertyType === "APARTMENT"
                    ? "Apartments"
                    : filters.propertyType === "INDEPENDENT_HOUSE"
                    ? "Independent Houses"
                    : filters.propertyType === "PG"
                    ? "PGs & Co-Living"
                    : "Stays & Homes"
                }`}
            {filters.city && filters.city !== "All" ? ` in ${filters.city}` : " across India"}
          </h1>
          <p className="text-xs text-slate-500">
            Field-verified PGs, Apartments &amp; Independent Houses • Zero Brokerage
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mobile Filter Trigger */}
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-brand-500" /> Filters
          </button>

          {/* Mobile List / Map Toggle */}
          <div className="flex rounded-xl border border-slate-200 p-0.5 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileView("LIST")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                mobileView === "LIST" ? "bg-brand-500 text-white" : "text-slate-600"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setMobileView("MAP")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                mobileView === "MAP" ? "bg-brand-500 text-white" : "text-slate-600"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" /> Map
            </button>
          </div>

          {/* Desktop Map Toggle */}
          <button
            type="button"
            onClick={() => setShowMapDesktop((v) => !v)}
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 lg:inline-flex"
          >
            <MapIcon className="h-4 w-4 text-brand-500" />
            {showMapDesktop ? "Hide Map" : "Show Map"}
          </button>

          {/* Sort */}
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" />
            <select
              value={filters.sort || "relevance"}
              onChange={(e) => updateFilters({ ...filters, sort: e.target.value as SearchFilters["sort"] })}
              aria-label="Sort PGs"
              className="bg-transparent text-xs font-bold text-slate-700 outline-none"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="rent_asc">Rent: Low to High</option>
              <option value="rent_desc">Rent: High to Low</option>
              <option value="distance_asc">Nearest to College / Office</option>
              <option value="rating_desc">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Layout: Sidebar + List + Map */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <div className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
            <FilterSidebar filters={filters} onChange={updateFilters} onReset={resetFilters} />
          </div>
        </div>

        {/* Results List */}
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
            <EmptyState
              actionLabel="Reset All PG Filters"
              onAction={resetFilters}
            />
          ) : (
            <div className={`grid grid-cols-1 gap-4 ${showMapDesktop ? "" : "md:grid-cols-2 xl:grid-cols-3"}`}>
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

        {/* Interactive Map View (Desktop Split + Mobile Map Tab) */}
        {(showMapDesktop || mobileView === "MAP") && (
          <div
            className={`${
              showMapDesktop ? "lg:col-span-4" : "lg:hidden"
            } ${mobileView === "MAP" ? "block" : "hidden lg:block"}`}
          >
            <div className="sticky top-20">
              <PgMap
                pgs={pgs}
                activePgId={hoveredPgId}
                onSelectPg={(id) => setHoveredPgId(id)}
                heightClass="h-[540px]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm lg:hidden">
          <div className="h-full w-full max-w-sm overflow-y-auto bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Filter PGs</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-xl p-1.5 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterSidebar filters={filters} onChange={updateFilters} onReset={resetFilters} />
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-4 w-full rounded-xl bg-brand-500 py-3 text-sm font-bold text-white"
            >
              Show {pgs.length} Homes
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

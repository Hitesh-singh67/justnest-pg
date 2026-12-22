"use client";

import React from "react";
import { RotateCcw, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { POPULAR_LANDMARKS } from "@/lib/geo";
import type { PgGender, PropertyType, SearchFilters, SharingType } from "@/lib/types";

interface Props {
  filters: SearchFilters;
  onChange: (next: SearchFilters) => void;
  onReset: () => void;
}

export function FilterSidebar({ filters, onChange, onReset }: Props) {
  const update = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const toggleBool = (key: keyof SearchFilters) => {
    onChange({ ...filters, [key]: !filters[key] });
  };

  const landmarks = POPULAR_LANDMARKS.filter(
    (l) => !filters.city || filters.city === "All" || l.city === filters.city
  );

  return (
    <aside className="space-y-5 rounded-3xl border border-[#e6dac9] bg-[#fffdf9] p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-[#efe6d8] pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#b4692e]" />
          <h2 className="font-editorial text-base font-bold text-[#201814]">Smart Filters</h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#b4692e] hover:text-[#9a5420]"
        >
          <RotateCcw className="h-3 w-3" /> Reset All
        </button>
      </div>

      {/* Property Category */}
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Property Category
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { val: "", label: "All Types" },
              { val: "PG", label: "PG & Co-Living" },
              { val: "APARTMENT", label: "Apartments" },
              { val: "INDEPENDENT_HOUSE", label: "Indep. Houses" },
            ] as Array<{ val: PropertyType | ""; label: string }>
          ).map((item) => {
            const active = (filters.propertyType || "") === item.val;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => update("propertyType", item.val)}
                className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                  active
                    ? "border-[#261b15] bg-[#261b15] text-white"
                    : "border-[#e6dac9] text-[#5c4b40] hover:bg-[#fbf5ee]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Occupant Preference */}
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Ideal For
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { val: "BOYS", label: "Boys" },
              { val: "GIRLS", label: "Girls" },
              { val: "CO_LIVING", label: "Co-Living" },
              { val: "FAMILY", label: "Family" },
              { val: "ALL", label: "Anyone" },
            ] as Array<{ val: PgGender; label: string }>
          ).map((item) => {
            const active = filters.gender === item.val;
            return (
              <button
                key={item.val}
                type="button"
                onClick={() => update("gender", active ? "" : item.val)}
                className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-stone-200 text-slate-600 hover:bg-stone-50"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sharing / Unit Config */}
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Room / BHK Configuration
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { val: "SINGLE", label: "Single Room" },
              { val: "DOUBLE", label: "Double" },
              { val: "TRIPLE", label: "Triple" },
              { val: "FOUR_PLUS", label: "4+ Sharing" },
              { val: "STUDIO", label: "Studio" },
              { val: "ONE_BHK", label: "1 BHK" },
              { val: "TWO_BHK", label: "2 BHK" },
              { val: "THREE_BHK", label: "3 BHK+" },
            ] as Array<{ val: SharingType; label: string }>
          ).map((item) => {
            const active = filters.sharing === item.val;
            return (
              <button
                key={item.val}
                type="button"
                onClick={() => update("sharing", active ? "" : item.val)}
                className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-stone-200 text-slate-600 hover:bg-stone-50"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Budget Range */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Monthly Budget
          </p>
          <span className="text-xs font-bold text-brand-600">
            Up to ₹{(filters.maxRent ?? 120000).toLocaleString("en-IN")}
          </span>
        </div>
        <div className="mb-2.5 grid grid-cols-4 gap-1">
          {[
            { label: "≤₹10k", max: 10000 },
            { label: "≤₹25k", max: 25000 },
            { label: "≤₹50k", max: 50000 },
            { label: "Any", max: undefined },
          ].map((b) => {
            const active = filters.maxRent === b.max;
            return (
              <button
                key={b.label}
                type="button"
                onClick={() => update("maxRent", b.max)}
                className={`rounded-lg border py-1 text-[10px] font-bold transition ${
                  active
                    ? "border-[#261b15] bg-[#261b15] text-white"
                    : "border-[#e6dac9] text-[#5c4b40] hover:bg-[#fbf5ee]"
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </div>
        <input
          type="range"
          min={4000}
          max={120000}
          step={1000}
          value={filters.maxRent ?? 120000}
          onChange={(e) => update("maxRent", Number(e.target.value))}
          className="w-full accent-brand-500"
        />
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min ₹"
            value={filters.minRent ?? ""}
            onChange={(e) => update("minRent", e.target.value ? Number(e.target.value) : undefined)}
            className="w-full rounded-xl border border-stone-200 px-2.5 py-1.5 text-xs outline-none focus:border-brand-500"
          />
          <input
            type="number"
            placeholder="Max ₹"
            value={filters.maxRent ?? ""}
            onChange={(e) => update("maxRent", e.target.value ? Number(e.target.value) : undefined)}
            className="w-full rounded-xl border border-stone-200 px-2.5 py-1.5 text-xs outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Distance from Hub / Metro / College */}
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Distance to Hub / Metro / College
        </p>
        <select
          value={filters.landmark || ""}
          onChange={(e) => update("landmark", e.target.value || undefined)}
          className="mb-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-medium text-slate-800 outline-none focus:border-brand-500"
        >
          <option value="">Nearest Default Landmark</option>
          {landmarks.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name} ({l.city})
            </option>
          ))}
        </select>
        <div className="grid grid-cols-4 gap-1">
          {[1, 2, 5, undefined].map((km, idx) => {
            const active = filters.maxDistanceKm === km;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => update("maxDistanceKm", km)}
                className={`rounded-lg border py-1.5 text-[11px] font-semibold ${
                  active
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-stone-200 text-slate-600 hover:bg-stone-50"
                }`}
              >
                {km ? `≤ ${km} km` : "Any"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Curfew / Access */}
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Gate / Access Timing
        </p>
        <select
          value={filters.curfew || "Any"}
          onChange={(e) => update("curfew", e.target.value)}
          className="w-full rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-medium text-slate-800 outline-none focus:border-brand-500"
        >
          <option value="Any">Any Timing</option>
          <option value="No Curfew">No Curfew (24x7 Access)</option>
          <option value="10:00 PM">10:00 PM or later</option>
          <option value="10:30 PM">10:30 PM or later</option>
          <option value="11:00 PM">11:00 PM or later</option>
        </select>
      </div>

      {/* Amenities & Verification */}
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Amenities &amp; Trust
        </p>
        <div className="space-y-2">
          {(
            [
              { key: "foodIncluded", label: "Meals / Tiffin Included" },
              { key: "ac", label: "Air Conditioning (AC)" },
              { key: "wifi", label: "High-Speed WiFi" },
              { key: "attachedWashroom", label: "Attached Washroom" },
              { key: "laundry", label: "Laundry Service" },
              { key: "parking", label: "Parking Available" },
              { key: "availableNow", label: "Ready to Move Now" },
              { key: "verifiedOnly", label: "Field Verified Only", icon: ShieldCheck },
            ] as const
          ).map((item) => {
            const checked = Boolean(filters[item.key]);
            return (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-100 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-stone-50"
              >
                <span className="flex items-center gap-1.5">
                  {"icon" in item && item.icon && <item.icon className="h-3.5 w-3.5 text-emerald-600" />}
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBool(item.key)}
                  className="h-4 w-4 rounded accent-brand-500"
                />
              </label>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

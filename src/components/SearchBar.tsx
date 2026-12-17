"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search, Sparkles } from "lucide-react";
import { DELHI_NCR_CITIES, POPULAR_LANDMARKS } from "@/lib/geo";

const LOCALITY_SUGGESTIONS = [
  { label: "DU North Campus / Kamla Nagar, Delhi", q: "North Campus", city: "Delhi" },
  { label: "Hauz Khas / IIT Delhi, Delhi", q: "Hauz Khas", city: "Delhi" },
  { label: "DLF Cyber City (Phase 3), Gurugram", q: "Cyber City", city: "Gurugram" },
  { label: "HUDA City Centre / Sector 45, Gurugram", q: "Sector 45", city: "Gurugram" },
  { label: "Sector 62 IT Hub / JIIT, Noida", q: "Sector 62", city: "Noida" },
  { label: "Amity University (Sector 126), Noida", q: "Amity", city: "Noida" },
  { label: "Knowledge Park II & III, Greater Noida", q: "Knowledge Park", city: "Greater Noida" },
  { label: "Indirapuram / Vaishali Metro, Ghaziabad", q: "Indirapuram", city: "Ghaziabad" },
  { label: "Sector 15 / Bata Chowk Metro, Faridabad", q: "Sector 15", city: "Faridabad" },
  { label: "MIET (Modipuram), Meerut", q: "MIET", city: "Meerut" },
  { label: "CCS University (Saket), Meerut", q: "CCS University", city: "Meerut" },
];

export function SearchBar({
  initialCity = "All",
  initialQuery = "",
  initialGender = "",
  compact = false,
  onSearchSubmit,
}: {
  initialCity?: string;
  initialQuery?: string;
  initialGender?: string;
  compact?: boolean;
  onSearchSubmit?: (params: { city: string; q: string; gender: string }) => void;
}) {
  const router = useRouter();
  const [city, setCity] = useState(initialCity);
  const [q, setQ] = useState(initialQuery);
  const [gender, setGender] = useState(initialGender);
  const [focused, setFocused] = useState(false);

  const suggestions = useMemo(() => {
    const term = q.trim().toLowerCase();
    const pool = [
      ...LOCALITY_SUGGESTIONS,
      ...POPULAR_LANDMARKS.map((l) => ({
        label: `${l.name}, ${l.city}`,
        q: l.name.split("(")[0].trim(),
        city: l.city,
      })),
    ];
    const unique = Array.from(new Map(pool.map((i) => [i.label, i])).values());
    return unique
      .filter((item) => {
        if (city !== "All" && item.city !== city) return false;
        if (!term) return true;
        return item.label.toLowerCase().includes(term);
      })
      .slice(0, 6);
  }, [q, city]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFocused(false);
    if (onSearchSubmit) {
      onSearchSubmit({ city, q, gender });
      return;
    }
    const sp = new URLSearchParams();
    if (city && city !== "All") sp.set("city", city);
    if (q.trim()) sp.set("q", q.trim());
    if (gender) sp.set("gender", gender);
    router.push(`/search?${sp.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative w-full rounded-2xl border border-slate-200 bg-white shadow-lg ${
        compact ? "p-2" : "p-2.5 sm:p-3"
      }`}
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        {/* City Selector */}
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 md:w-44 md:border-r md:border-slate-200 md:bg-transparent md:rounded-none">
          <MapPin className="h-4 w-4 shrink-0 text-brand-500" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Select Delhi NCR City"
            className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none"
          >
            <option value="All">All Delhi NCR</option>
            {DELHI_NCR_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Locality / College / Office Search */}
        <div className="relative flex-1">
          <div className="flex items-center gap-2 px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={q}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 180)}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search locality, college (MIET, CCSU, MDI) or office (Cyber City)..."
              className="w-full text-sm text-slate-900 placeholder:text-slate-400 outline-none"
            />
          </div>

          {focused && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="bg-slate-50 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Popular PG Hubs &amp; Landmarks
              </div>
              {suggestions.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onMouseDown={() => {
                    setQ(s.q);
                    setCity(s.city);
                    setFocused(false);
                  }}
                  className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm hover:bg-brand-50"
                >
                  <span className="font-medium text-slate-800">{s.label}</span>
                  <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                    {s.city}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Gender Quick Pill */}
        <div className="flex items-center gap-2 border-t border-slate-100 pt-2 md:border-l md:border-t-0 md:pl-3 md:pt-0">
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            aria-label="PG Gender Category"
            className="w-full rounded-xl bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none md:w-36"
          >
            <option value="">Any PG Type</option>
            <option value="BOYS">Boys PG</option>
            <option value="GIRLS">Girls PG</option>
            <option value="CO_LIVING">Co-Living PG</option>
          </select>

          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:from-brand-600 hover:to-brand-700"
          >
            <Sparkles className="h-4 w-4" />
            Search PGs
          </button>
        </div>
      </div>
    </form>
  );
}

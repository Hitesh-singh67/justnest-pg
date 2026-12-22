"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Home, MapPin, Search, Sparkles, Users } from "lucide-react";
import { POPULAR_INDIAN_CITIES, POPULAR_LANDMARKS } from "@/lib/geo";
import type { PropertyType } from "@/lib/types";

const LOCALITY_SUGGESTIONS = [
  { label: "Indiranagar 100ft Rd, Bengaluru", q: "Indiranagar", city: "Bengaluru" },
  { label: "Koramangala Tech Hub, Bengaluru", q: "Koramangala", city: "Bengaluru" },
  { label: "Bandra West / Pali Hill, Mumbai", q: "Bandra", city: "Mumbai" },
  { label: "Koregaon Park, Pune", q: "Koregaon Park", city: "Pune" },
  { label: "Jubilee Hills / HITEC City, Hyderabad", q: "Jubilee Hills", city: "Hyderabad" },
  { label: "DLF Cyber City / Golf Course Rd, Gurugram", q: "Cyber City", city: "Gurugram" },
  { label: "Hauz Khas / DU North Campus, Delhi", q: "Hauz Khas", city: "Delhi" },
  { label: "Vaishali Nagar, Jaipur", q: "Vaishali Nagar", city: "Jaipur" },
  { label: "Sector 62 IT Hub, Noida", q: "Sector 62", city: "Noida" },
  { label: "MIET / Modipuram, Meerut", q: "MIET", city: "Meerut" },
];

const TYPE_TABS: Array<{ id: PropertyType | ""; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "", label: "All Stays", icon: Sparkles },
  { id: "PG", label: "PG & Co-Living", icon: Users },
  { id: "APARTMENT", label: "Apartments", icon: Building2 },
  { id: "INDEPENDENT_HOUSE", label: "Independent Houses", icon: Home },
];

export function SearchBar({
  initialCity = "All",
  initialQuery = "",
  initialPropertyType = "",
  initialGender = "",
  compact = false,
  onSearchSubmit,
}: {
  initialCity?: string;
  initialQuery?: string;
  initialPropertyType?: PropertyType | "";
  initialGender?: string;
  compact?: boolean;
  onSearchSubmit?: (params: {
    city: string;
    q: string;
    propertyType: PropertyType | "";
    gender: string;
  }) => void;
}) {
  const router = useRouter();
  const [city, setCity] = useState(initialCity);
  const [q, setQ] = useState(initialQuery);
  const [propertyType, setPropertyType] = useState<PropertyType | "">(initialPropertyType);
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
      onSearchSubmit({ city, q, propertyType, gender });
      return;
    }
    const sp = new URLSearchParams();
    if (city && city !== "All") sp.set("city", city);
    if (propertyType) sp.set("propertyType", propertyType);
    if (q.trim()) sp.set("q", q.trim());
    if (gender) sp.set("gender", gender);
    router.push(`/search?${sp.toString()}`);
  }

  return (
    <div className="w-full space-y-2.5">
      {/* Segmented Property Type Tabs */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-black/20 p-1.5 backdrop-blur-md">
        {TYPE_TABS.map((t) => {
          const active = propertyType === t.id;
          return (
            <button
              key={t.label}
              type="button"
              onClick={() => {
                setPropertyType(t.id);
                if (onSearchSubmit) {
                  onSearchSubmit({ city, q, propertyType: t.id, gender });
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                active
                  ? "bg-[#fffdf9] text-[#261b15] shadow-md"
                  : compact
                  ? "bg-[#2e2017]/80 text-[#ead8c3] hover:bg-white/20 hover:text-white"
                  : "text-[#f3e3ce] hover:bg-white/15 hover:text-white"
              }`}
            >
              <t.icon className={`h-3.5 w-3.5 ${active ? "text-[#b4692e]" : "text-[#f3c89b]"}`} />
              {t.label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className={`relative w-full rounded-2xl border border-[#e6dac9] bg-[#fffdf9] shadow-2xl ${
          compact ? "p-2" : "p-2.5 sm:p-3"
        }`}
      >
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          {/* City Selector */}
          <div className="flex items-center gap-2 rounded-xl bg-stone-50 px-3 py-2.5 md:w-44 md:rounded-none md:border-r md:border-stone-200 md:bg-transparent">
            <MapPin className="h-4 w-4 shrink-0 text-brand-500" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Select Indian City"
              className="w-full bg-transparent text-sm font-bold text-slate-800 outline-none"
            >
              <option value="All">All India</option>
              {POPULAR_INDIAN_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Locality / Hub / Landmark Input */}
          <div className="relative flex-1">
            <div className="flex items-center gap-2 px-3 py-2">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="text"
                value={q}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 180)}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search Indiranagar, Bandra, Cyber City, Hauz Khas, college or metro..."
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 outline-none"
              />
            </div>

            {focused && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
                <div className="bg-stone-50 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Trending Indian Hubs &amp; Landmarks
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
                    <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                      {s.city}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Tenant / Stay Preference */}
          <div className="flex items-center gap-2 border-t border-stone-100 pt-2 md:border-l md:border-t-0 md:pl-3 md:pt-0">
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              aria-label="Occupant Preference"
              className="w-full rounded-xl bg-stone-50 px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none md:w-36"
            >
              <option value="">Who&apos;s Staying?</option>
              <option value="BOYS">Boys / Men</option>
              <option value="GIRLS">Girls / Women</option>
              <option value="CO_LIVING">Co-Living</option>
              <option value="FAMILY">Family / Couples</option>
              <option value="ALL">Anyone Welcome</option>
            </select>

            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#261b15] via-[#3a281d] to-[#b4692e] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:shadow-lg hover:brightness-110"
            >
              <Sparkles className="h-4 w-4 text-[#f3c89b]" />
              Search
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

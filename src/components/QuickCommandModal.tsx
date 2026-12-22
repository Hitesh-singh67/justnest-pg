"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Compass,
  GitCompareArrows,
  Heart,
  Home,
  MapPin,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { POPULAR_INDIAN_CITIES } from "@/lib/geo";

interface QuickCommandItem {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  group: "Categories" | "Cities" | "Actions";
  icon: React.ComponentType<{ className?: string }>;
}

const STATIC_ITEMS: QuickCommandItem[] = [
  {
    id: "cat-pg",
    label: "Explore PGs & Co-Living Suites",
    subtitle: "Meals, WiFi, single/double rooms across India",
    href: "/search?propertyType=PG",
    group: "Categories",
    icon: Users,
  },
  {
    id: "cat-apt",
    label: "Browse Designer Apartments & Flats",
    subtitle: "Studio, 1 BHK & 2 BHK furnished residences",
    href: "/search?propertyType=APARTMENT",
    group: "Categories",
    icon: Building2,
  },
  {
    id: "cat-house",
    label: "Discover Independent Houses & Villas",
    subtitle: "Private gardens, terraces & multi-car garages",
    href: "/search?propertyType=INDEPENDENT_HOUSE",
    group: "Categories",
    icon: Home,
  },
  {
    id: "act-compare",
    label: "Open Side-by-Side Comparison",
    subtitle: "Compare rent, security deposit & distance up to 3 stays",
    href: "/compare",
    group: "Actions",
    icon: GitCompareArrows,
  },
  {
    id: "act-shortlist",
    label: "View Saved Shortlist & Visits",
    subtitle: "Check booked tours and favourite homes",
    href: "/shortlist",
    group: "Actions",
    icon: Heart,
  },
  {
    id: "act-owner",
    label: "List a PG, Apartment or House",
    subtitle: "Zero brokerage direct owner onboarding",
    href: "/owner",
    group: "Actions",
    icon: Sparkles,
  },
];

export function QuickCommandModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);

  const allItems = useMemo<QuickCommandItem[]>(() => {
    const cityItems: QuickCommandItem[] = POPULAR_INDIAN_CITIES.map((city) => ({
      id: `city-${city}`,
      label: `Residences in ${city}`,
      subtitle: `PGs, Apartments & Independent Houses in ${city}`,
      href: `/search?city=${encodeURIComponent(city)}`,
      group: "Cities",
      icon: MapPin,
    }));
    return [...STATIC_ITEMS, ...cityItems];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 10);
    return allItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === "Enter" && filtered[activeIdx]) {
        e.preventDefault();
        router.push(filtered[activeIdx].href);
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, activeIdx, router, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/65 px-4 pt-20 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#e6dac9] bg-[#fffdf9] shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-[#e6dac9] bg-gradient-to-r from-[#1e1510] via-[#3a281d] to-[#5e3d28] px-4 py-3.5 text-white">
          <Search className="h-4 w-4 text-[#f3c89b]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to city (Bengaluru, Mumbai...), Apartments, Houses, PGs..."
            className="w-full bg-transparent text-sm text-white placeholder:text-[#e6d5c3]/75 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/10 p-1.5 text-[#e6d5c3] hover:bg-white/20 hover:text-white"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center text-xs text-[#786557]">
              <Compass className="mb-2 h-6 w-6 text-brand-500" />
              No direct match. Press below to search &ldquo;{query}&rdquo; across India.
              <button
                type="button"
                onClick={() => {
                  router.push(`/search?q=${encodeURIComponent(query)}`);
                  onClose();
                }}
                className="mt-3 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white"
              >
                Search &ldquo;{query}&rdquo;
              </button>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    router.push(item.href);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left transition ${
                    active ? "bg-[#fbf5ee] text-brand-700" : "text-[#201814] hover:bg-[#f6efe4]/70"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        active ? "bg-brand-600 text-white" : "bg-[#f6efe4] text-[#786557]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold">{item.label}</p>
                      <p className="truncate text-[11px] text-[#786557]">{item.subtitle}</p>
                    </div>
                  </div>
                  <div className="ml-2 flex shrink-0 items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                      {item.group}
                    </span>
                    <ArrowRight className={`h-3.5 w-3.5 ${active ? "text-brand-600" : "text-slate-300"}`} />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
          <span>↑↓ Navigate • ↵ Open • Esc Close</span>
          <span className="font-bold text-brand-600">JustNest Quick Jump</span>
        </div>
      </div>
    </div>
  );
}

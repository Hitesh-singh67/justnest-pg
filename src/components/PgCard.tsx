"use client";

import React from "react";
import Link from "next/link";
import {
  BedDouble,
  Building2,
  CheckCircle2,
  Clock,
  GitCompareArrows,
  Heart,
  Home,
  MapPin,
  ShieldCheck,
  Star,
  Users,
  Utensils,
  Wifi,
  Wind,
} from "lucide-react";
import type { PgListingDTO } from "@/lib/types";
import { useApp } from "./AppProvider";

const PROPERTY_BADGE: Record<
  string,
  { label: string; cls: string; icon: React.ComponentType<{ className?: string }> }
> = {
  PG: {
    label: "PG & Co-Living",
    cls: "bg-brand-600 text-white",
    icon: Users,
  },
  APARTMENT: {
    label: "Apartment",
    cls: "bg-indigo-700 text-white",
    icon: Building2,
  },
  INDEPENDENT_HOUSE: {
    label: "Independent House",
    cls: "bg-amber-600 text-white",
    icon: Home,
  },
};

const GENDER_BADGE: Record<string, { label: string; cls: string }> = {
  BOYS: { label: "Boys", cls: "bg-sky-50 text-sky-800 ring-sky-200" },
  GIRLS: { label: "Girls", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
  CO_LIVING: { label: "Co-Living", cls: "bg-teal-50 text-teal-800 ring-teal-200" },
  FAMILY: { label: "Family / Pro", cls: "bg-amber-50 text-amber-800 ring-amber-200" },
  ALL: { label: "Anyone", cls: "bg-stone-100 text-stone-800 ring-stone-200" },
};

export const SHARING_LABEL: Record<string, string> = {
  SINGLE: "Single",
  DOUBLE: "Double",
  TRIPLE: "Triple",
  FOUR_PLUS: "4+ Sharing",
  STUDIO: "Studio",
  ONE_BHK: "1 BHK",
  TWO_BHK: "2 BHK",
  THREE_BHK: "3 BHK+",
};

export function PgCard({
  pg,
  selectedOnMap = false,
  onHover,
}: {
  pg: PgListingDTO;
  selectedOnMap?: boolean;
  onHover?: (pgId: string | null) => void;
}) {
  const { shortlistIds, compareIds, toggleShortlist, toggleCompare } = useApp();
  const isShortlisted = shortlistIds.includes(pg.id);
  const isCompared = compareIds.includes(pg.id);
  const pBadge = PROPERTY_BADGE[pg.propertyType] || PROPERTY_BADGE.PG;
  const g = GENDER_BADGE[pg.gender] || GENDER_BADGE.ALL;
  const PropIcon = pBadge.icon;

  return (
    <article
      onMouseEnter={() => onHover?.(pg.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group flex flex-col overflow-hidden rounded-3xl border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
        selectedOnMap
          ? "border-brand-500 ring-2 ring-brand-200 shadow-lg"
          : "border-stone-200/90 shadow-sm"
      }`}
    >
      {/* Image Header */}
      <div className="relative h-52 w-full overflow-hidden bg-stone-100">
        <Link href={`/pg/${pg.slug}`}>
          <img
            src={
              pg.photos[0] ||
              "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80"
            }
            alt={pg.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-sm ${pBadge.cls}`}
          >
            <PropIcon className="h-3 w-3" /> {pBadge.label}
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${g.cls}`}>
            {g.label}
          </span>
        </div>

        {/* Shortlist */}
        <button
          type="button"
          onClick={() => toggleShortlist(pg.id)}
          aria-label={isShortlisted ? "Remove from shortlist" : "Add to shortlist"}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-lg backdrop-blur transition ${
            isShortlisted
              ? "bg-coral-500 text-white"
              : "bg-white/90 text-slate-700 hover:bg-white hover:text-coral-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${isShortlisted ? "fill-current" : ""}`} />
        </button>

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="rounded-lg bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
              {pg.city}
            </span>
            {pg.isFieldVerified ? (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/95 px-2 py-0.5 text-[10px] font-bold text-white">
                <ShieldCheck className="h-3 w-3" /> Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-lg bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">
                <CheckCircle2 className="h-3 w-3" /> Approved
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-black/70 px-2 py-0.5 text-xs font-bold text-white backdrop-blur-sm">
            <Star className="h-3 w-3 fill-[#e8b86d] text-[#e8b86d]" />
            {pg.avgRating > 0 ? pg.avgRating.toFixed(1) : "New"}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link href={`/pg/${pg.slug}`} className="hover:text-brand-600">
          <h3 className="line-clamp-1 text-base font-extrabold text-[#082220]">{pg.title}</h3>
        </Link>

        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-500" />
          <span className="truncate">
            {pg.locality}, {pg.city} • {pg.distanceToLandmarkKm} km to {pg.nearestCollegeOrOffice}
          </span>
        </p>

        {/* Unit / Sharing Options Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pg.sharingOptions.map((opt) => (
            <span
              key={opt.id}
              className="rounded-lg border border-stone-200 bg-stone-50/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
            >
              {SHARING_LABEL[opt.sharingType] || opt.sharingType}: ₹
              {opt.monthlyRent.toLocaleString("en-IN")}
            </span>
          ))}
        </div>

        {/* Key Amenities Strip */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-600">
          {pg.foodIncluded && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700">
              <Utensils className="h-3 w-3" /> Meals
            </span>
          )}
          {pg.ac && (
            <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-sky-700">
              <Wind className="h-3 w-3" /> AC
            </span>
          )}
          {pg.wifi && (
            <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-teal-800">
              <Wifi className="h-3 w-3" /> WiFi
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-0.5 text-slate-700">
            <Clock className="h-3 w-3" /> {pg.curfewTime}
          </span>
        </div>

        {/* Bottom Price + Actions */}
        <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-3.5 mt-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Starts at
            </p>
            <p className="text-lg font-black text-[#082220]">
              ₹{pg.startingRent.toLocaleString("en-IN")}
              <span className="text-xs font-medium text-slate-500">/mo</span>
            </p>
            <p className="flex items-center gap-1 text-[11px] font-semibold text-brand-600">
              <BedDouble className="h-3.5 w-3.5" />
              {pg.totalAvailableBeds > 0
                ? `${pg.totalAvailableBeds} ${pg.propertyType === "PG" ? "beds vacant" : "units ready"}`
                : "Waitlist / Occupied"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleCompare(pg.id)}
              title="Add to Compare (up to 3 homes)"
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                isCompared
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-stone-200 text-slate-600 hover:bg-stone-50"
              }`}
            >
              <GitCompareArrows className="h-3.5 w-3.5" />
              {isCompared ? "Added" : "Compare"}
            </button>
            <Link
              href={`/pg/${pg.slug}`}
              className="rounded-xl bg-[#082220] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-brand-600"
            >
              View Home
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

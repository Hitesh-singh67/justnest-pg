"use client";

import React from "react";
import Link from "next/link";
import {
  BedDouble,
  CheckCircle2,
  Clock,
  GitCompareArrows,
  Heart,
  MapPin,
  ShieldCheck,
  Star,
  Utensils,
  Wifi,
  Wind,
} from "lucide-react";
import type { PgListingDTO } from "@/lib/types";
import { useApp } from "./AppProvider";

const GENDER_BADGE: Record<string, { label: string; cls: string }> = {
  BOYS: { label: "Boys PG", cls: "bg-sky-50 text-sky-800 ring-sky-200" },
  GIRLS: { label: "Girls PG", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
  CO_LIVING: { label: "Co-Living PG", cls: "bg-teal-50 text-teal-800 ring-teal-200" },
};

const SHARING_LABEL: Record<string, string> = {
  SINGLE: "Single",
  DOUBLE: "Double",
  TRIPLE: "Triple",
  FOUR_PLUS: "4+ Sharing",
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
  const g = GENDER_BADGE[pg.gender] || GENDER_BADGE.CO_LIVING;

  return (
    <article
      onMouseEnter={() => onHover?.(pg.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group flex flex-col overflow-hidden rounded-3xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl ${
        selectedOnMap ? "border-brand-500 ring-2 ring-brand-200 shadow-md" : "border-stone-200 shadow-sm"
      }`}
    >
      {/* Image Header */}
      <div className="relative h-48 w-full overflow-hidden bg-stone-100">
        <Link href={`/pg/${pg.slug}`}>
          <img
            src={pg.photos[0] || "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80"}
            alt={pg.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${g.cls}`}>
            {g.label}
          </span>
          {pg.isFieldVerified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              <ShieldCheck className="h-3 w-3" /> JustNest Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              <CheckCircle2 className="h-3 w-3" /> Approved PG
            </span>
          )}
        </div>

        {/* Shortlist */}
        <button
          type="button"
          onClick={() => toggleShortlist(pg.id)}
          aria-label={isShortlisted ? "Remove from shortlist" : "Add to shortlist"}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-md transition ${
            isShortlisted
              ? "bg-coral-500 text-white"
              : "bg-white/95 text-slate-700 hover:bg-white hover:text-coral-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${isShortlisted ? "fill-current" : ""}`} />
        </button>

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between">
          <span className="rounded-lg bg-slate-900/75 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
            {pg.city}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900/85 px-2 py-0.5 text-xs font-bold text-white backdrop-blur-sm">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {pg.avgRating > 0 ? pg.avgRating.toFixed(1) : "New"}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/pg/${pg.slug}`} className="hover:text-brand-600">
          <h3 className="line-clamp-1 text-base font-bold text-slate-900">{pg.title}</h3>
        </Link>

        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-500" />
          <span className="truncate">
            {pg.locality}, {pg.city} • {pg.distanceToLandmarkKm} km from {pg.nearestCollegeOrOffice}
          </span>
        </p>

        {/* Sharing Options Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pg.sharingOptions.map((opt) => (
            <span
              key={opt.id}
              className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-[11px] font-semibold text-slate-700"
            >
              {SHARING_LABEL[opt.sharingType]}: ₹{opt.monthlyRent.toLocaleString("en-IN")}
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
            <p className="text-[11px] font-medium text-slate-500">Starts at</p>
            <p className="text-lg font-extrabold text-slate-900">
              ₹{pg.startingRent.toLocaleString("en-IN")}
              <span className="text-xs font-medium text-slate-500">/mo</span>
            </p>
            <p className="flex items-center gap-1 text-[11px] font-semibold text-brand-700">
              <BedDouble className="h-3.5 w-3.5" />
              {pg.totalAvailableBeds > 0 ? `${pg.totalAvailableBeds} beds vacant` : "Waitlist / Full"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleCompare(pg.id)}
              title="Add to Compare (up to 3 PGs)"
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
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
              className="rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-700"
            >
              View Nest
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

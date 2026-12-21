"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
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
import { QuickViewModal } from "./QuickViewModal";

const PROPERTY_BADGE: Record<
  string,
  { label: string; cls: string; icon: React.ComponentType<{ className?: string }> }
> = {
  PG: {
    label: "PG & Co-Living",
    cls: "bg-slate-900/85 text-white ring-1 ring-white/20 backdrop-blur-md",
    icon: Users,
  },
  APARTMENT: {
    label: "Apartment",
    cls: "bg-indigo-700/90 text-white ring-1 ring-indigo-300/30 backdrop-blur-md",
    icon: Building2,
  },
  INDEPENDENT_HOUSE: {
    label: "Independent House",
    cls: "bg-amber-950/90 text-amber-300 ring-1 ring-amber-300/40 backdrop-blur-md",
    icon: Home,
  },
};

const GENDER_BADGE: Record<string, { label: string; cls: string }> = {
  BOYS: { label: "Boys", cls: "bg-sky-50 text-sky-800 ring-sky-200" },
  GIRLS: { label: "Girls", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
  CO_LIVING: { label: "Co-Living", cls: "bg-indigo-50 text-indigo-800 ring-indigo-200" },
  FAMILY: { label: "Family / Pro", cls: "bg-amber-50 text-amber-800 ring-amber-200" },
  ALL: { label: "Anyone", cls: "bg-slate-100 text-slate-800 ring-slate-200" },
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

const FALLBACK_PHOTO =
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80";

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
  const [photoIdx, setPhotoIdx] = useState(0);
  const [quickOpen, setQuickOpen] = useState(false);

  const photos = pg.photos?.length ? pg.photos : [FALLBACK_PHOTO];
  const isShortlisted = shortlistIds.includes(pg.id);
  const isCompared = compareIds.includes(pg.id);
  const pBadge = PROPERTY_BADGE[pg.propertyType] || PROPERTY_BADGE.PG;
  const g = GENDER_BADGE[pg.gender] || GENDER_BADGE.ALL;
  const PropIcon = pBadge.icon;

  const prevPhoto = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx((i) => (i - 1 + photos.length) % photos.length);
  };

  const nextPhoto = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx((i) => (i + 1) % photos.length);
  };

  return (
    <article
      onMouseEnter={() => onHover?.(pg.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group flex flex-col overflow-hidden rounded-3xl border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
        selectedOnMap
          ? "border-brand-500 ring-2 ring-brand-300 shadow-xl"
          : "border-stone-200/90 shadow-sm"
      }`}
    >
      {/* Interactive Photo Carousel Header */}
      <div className="relative h-56 w-full overflow-hidden bg-stone-100">
        <Link href={`/pg/${pg.slug}`} className="block h-full w-full">
          <img
            src={photos[photoIdx] || photos[0]}
            alt={pg.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        {/* Carousel Left / Right Controls */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevPhoto}
              aria-label="Previous photo"
              className="absolute left-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-black/80"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextPhoto}
              aria-label="Next photo"
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-black/80"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide ${pBadge.cls}`}
          >
            <PropIcon className="h-3 w-3 text-amber-300" /> {pBadge.label}
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 ${g.cls}`}>
            {g.label}
          </span>
        </div>

        {/* Quick Peek + Shortlist */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickOpen(true);
            }}
            aria-label="Quick peek residence"
            title="Quick Peek"
            className="flex h-9 items-center gap-1 rounded-full bg-slate-950/80 px-2.5 text-[11px] font-bold text-white shadow-lg backdrop-blur transition hover:bg-brand-600"
          >
            <Eye className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">Peek</span>
          </button>
          <button
            type="button"
            onClick={() => toggleShortlist(pg.id)}
            aria-label={isShortlisted ? "Remove from shortlist" : "Add to shortlist"}
            className={`flex h-9 w-9 items-center justify-center rounded-full shadow-lg backdrop-blur transition ${
              isShortlisted
                ? "bg-coral-500 text-white"
                : "bg-white/90 text-slate-700 hover:bg-white hover:text-coral-500"
            }`}
          >
            <Heart className={`h-4 w-4 ${isShortlisted ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* Photo Dots */}
        {photos.length > 1 && (
          <div className="absolute bottom-10 left-1/2 flex -translate-x-1/2 items-center gap-1">
            {photos.slice(0, 5).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View photo ${idx + 1}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setPhotoIdx(idx);
                }}
                className={`h-1.5 rounded-full transition-all ${
                  idx === photoIdx ? "w-4 bg-amber-300" : "w-1.5 bg-white/60 hover:bg-white"
                }`}
              />
            ))}
          </div>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="rounded-lg bg-black/65 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
              {pg.city}
            </span>
            {pg.isFieldVerified ? (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/95 px-2 py-0.5 text-[10px] font-bold text-white">
                <ShieldCheck className="h-3 w-3" /> Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-lg bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white">
                <CheckCircle2 className="h-3 w-3" /> Approved
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-black/75 px-2 py-0.5 text-xs font-extrabold text-white backdrop-blur-sm">
            <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
            {pg.avgRating > 0 ? pg.avgRating.toFixed(1) : "New"}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/pg/${pg.slug}`} className="hover:text-brand-600">
            <h3 className="line-clamp-1 text-base font-extrabold tracking-tight text-slate-900">
              {pg.title}
            </h3>
          </Link>
        </div>

        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-500" />
          <span className="truncate">
            {pg.locality} • {pg.distanceToLandmarkKm} km to {pg.nearestCollegeOrOffice}
          </span>
        </p>

        {/* Unit / Sharing Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pg.sharingOptions.map((opt) => (
            <span
              key={opt.id}
              className="rounded-xl border border-stone-200/80 bg-stone-50 px-2.5 py-1 text-[11px] font-bold text-slate-700"
            >
              {SHARING_LABEL[opt.sharingType] || opt.sharingType} • ₹
              {opt.monthlyRent.toLocaleString("en-IN")}
            </span>
          ))}
        </div>

        {/* Amenities Pills */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-600">
          {pg.foodIncluded && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-emerald-700">
              <Utensils className="h-3 w-3" /> Meals
            </span>
          )}
          {pg.ac && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2 py-0.5 text-sky-700">
              <Wind className="h-3 w-3" /> AC
            </span>
          )}
          {pg.wifi && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-0.5 text-indigo-800">
              <Wifi className="h-3 w-3" /> WiFi
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-slate-700">
            <Clock className="h-3 w-3" /> {pg.curfewTime}
          </span>
        </div>

        {/* Pricing + CTA Footer */}
        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5 mt-4">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Starts at
              </span>
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-700">
                ₹0 Brokerage
              </span>
            </div>
            <p className="text-lg font-black text-slate-900">
              ₹{pg.startingRent.toLocaleString("en-IN")}
              <span className="text-xs font-medium text-slate-500">/mo</span>
            </p>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-700">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  pg.totalAvailableBeds > 0 ? "bg-emerald-500 animate-pulse" : "bg-amber-400"
                }`}
              />
              <BedDouble className="h-3 w-3" />
              {pg.totalAvailableBeds > 0
                ? `${pg.totalAvailableBeds} ${pg.propertyType === "PG" ? "beds vacant" : "units ready"}`
                : "Waitlist"}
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
              className="rounded-xl bg-gradient-to-r from-[#0f172a] via-[#1e1b4b] to-brand-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
            >
              View Home
            </Link>
          </div>
        </div>
      </div>
      <QuickViewModal pg={pg} open={quickOpen} onClose={() => setQuickOpen(false)} />
    </article>
  );
}

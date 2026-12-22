"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Clock,
  GitCompareArrows,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
  Wifi,
  Wind,
  X,
} from "lucide-react";
import type { PgListingDTO } from "@/lib/types";
import { useApp } from "./AppProvider";

const SHARING_TEXT: Record<string, string> = {
  SINGLE: "Single Room",
  DOUBLE: "Double Sharing",
  TRIPLE: "Triple Sharing",
  FOUR_PLUS: "4+ Sharing",
  STUDIO: "Studio Suite",
  ONE_BHK: "1 BHK Flat",
  TWO_BHK: "2 BHK Home",
  THREE_BHK: "3 BHK+ Villa",
};

export function QuickViewModal({
  pg,
  open,
  onClose,
}: {
  pg: PgListingDTO;
  open: boolean;
  onClose: () => void;
}) {
  const { shortlistIds, compareIds, toggleShortlist, toggleCompare } = useApp();
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const photos = pg.photos?.length
    ? pg.photos
    : ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80"];
  const isShortlisted = shortlistIds.includes(pg.id);
  const isCompared = compareIds.includes(pg.id);

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-3xl border border-[#e6dac9] bg-[#fffdf9] shadow-2xl md:grid-cols-12"
      >
        {/* Left Photo Carousel */}
        <div className="relative h-64 bg-[#1e1510] md:col-span-6 md:h-auto md:min-h-[380px]">
          <img src={photos[idx] || photos[0]} alt={pg.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a120d]/85 via-transparent to-black/25" />

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setIdx((i) => (i - 1 + photos.length) % photos.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black"
                aria-label="Previous preview photo"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIdx((i) => (i + 1) % photos.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black"
                aria-label="Next preview photo"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            {pg.isFieldVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                <ShieldCheck className="h-3 w-3" /> Field Verified
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-bold text-white">
              <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
              {pg.avgRating > 0 ? pg.avgRating.toFixed(1) : "New"}
            </span>
          </div>

          <div className="absolute bottom-3 left-3 right-3 text-white">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#f3c89b]">
              {pg.locality}, {pg.city}
            </p>
            <p className="text-xs text-[#e6d5c3]">
              {pg.distanceToLandmarkKm} km from {pg.nearestCollegeOrOffice}
            </p>
          </div>
        </div>

        {/* Right Details */}
        <div className="flex flex-col justify-between p-6 md:col-span-6">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-editorial text-xl font-bold leading-snug text-[#201814]">{pg.title}</h3>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-1.5 text-[#786557] hover:bg-[#fbf5ee] hover:text-[#201814]"
                aria-label="Close quick peek"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-1 flex items-center gap-1 text-xs text-[#786557]">
              <MapPin className="h-3.5 w-3.5 text-brand-500" /> {pg.address}
            </p>

            <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#5c4b40]">
              {pg.description}
            </p>

            {/* Configurations */}
            <div className="mt-4 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#786557]">
                Available Options
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {pg.sharingOptions.map((opt) => (
                  <div
                    key={opt.id}
                    className="flex items-center justify-between rounded-xl border border-[#e6dac9] bg-[#fbf5ee] px-3 py-2 text-xs"
                  >
                    <span className="font-bold text-[#201814]">
                      {SHARING_TEXT[opt.sharingType] || opt.sharingType}
                    </span>
                    <span className="font-black text-brand-700">
                      ₹{opt.monthlyRent.toLocaleString("en-IN")}/mo
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Perks */}
            <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-semibold text-[#5c4b40]">
              {pg.foodIncluded && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-emerald-700">
                  <Utensils className="h-3 w-3" /> Meals
                </span>
              )}
              {pg.ac && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2 py-1 text-sky-700">
                  <Wind className="h-3 w-3" /> AC
                </span>
              )}
              {pg.wifi && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#fbf5ee] px-2 py-1 text-brand-700 ring-1 ring-[#e6dac9]">
                  <Wifi className="h-3 w-3" /> WiFi
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#f6efe4] px-2 py-1">
                <Clock className="h-3 w-3" /> {pg.curfewTime}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#fbf5ee] px-2 py-1 text-[#9a5420]">
                <BedDouble className="h-3 w-3" /> {pg.totalAvailableBeds} ready
              </span>
            </div>
          </div>

          <div className="mt-5 border-t border-[#efe6d8] pt-4">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="text-[#786557]">
                Security Deposit: <strong className="text-[#201814]">₹{pg.securityDeposit.toLocaleString("en-IN")}</strong>
              </span>
              <span className="inline-flex items-center gap-1 font-extrabold text-emerald-700">
                <Sparkles className="h-3 w-3" /> ₹0 Brokerage
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleShortlist(pg.id)}
                className={`rounded-xl border p-2.5 transition ${
                  isShortlisted
                    ? "border-coral-500 bg-orange-50 text-coral-600"
                    : "border-[#e6dac9] text-[#786557] hover:bg-[#fbf5ee]"
                }`}
                title="Shortlist"
              >
                <Heart className={`h-4 w-4 ${isShortlisted ? "fill-current" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(pg.id)}
                className={`rounded-xl border p-2.5 transition ${
                  isCompared
                    ? "border-brand-500 bg-[#fbf5ee] text-brand-700"
                    : "border-[#e6dac9] text-[#786557] hover:bg-[#fbf5ee]"
                }`}
                title="Compare"
              >
                <GitCompareArrows className="h-4 w-4" />
              </button>
              <Link
                href={`/pg/${pg.slug}`}
                onClick={onClose}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1e1510] via-[#3a281d] to-brand-600 py-2.5 text-xs font-extrabold text-white shadow-md hover:brightness-110"
              >
                Open Full Residence Page <ArrowRight className="h-3.5 w-3.5 text-[#f3c89b]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

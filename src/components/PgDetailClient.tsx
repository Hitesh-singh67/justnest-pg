"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  CalendarCheck,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Footprints,
  GitCompareArrows,
  Heart,
  Images,
  Lock,
  MapPin,
  Navigation,
  Phone,
  Share2,
  ShieldCheck,
  ShowerHead,
  Sparkles,
  Star,
  TrainFront,
  Users,
  Utensils,
  WashingMachine,
  Wifi,
  Wind,
  X,
  Zap,
} from "lucide-react";
import type { PgListingDTO, ReviewDTO } from "@/lib/types";
import { useApp } from "./AppProvider";
import { PgMap } from "./PgMap";
import { BookVisitModal } from "./BookVisitModal";
import { ReportModal } from "./ReportModal";

const SHARING_LABELS: Record<string, string> = {
  SINGLE: "Single Sharing",
  DOUBLE: "Double Sharing",
  TRIPLE: "Triple Sharing",
  FOUR_PLUS: "4+ Sharing",
  STUDIO: "Studio Suite",
  ONE_BHK: "1 BHK Apartment",
  TWO_BHK: "2 BHK Residence",
  THREE_BHK: "3 BHK+ Home / Villa",
};

const SHORT_LABELS: Record<string, string> = {
  SINGLE: "Single",
  DOUBLE: "Double",
  TRIPLE: "Triple",
  FOUR_PLUS: "4+ Beds",
  STUDIO: "Studio",
  ONE_BHK: "1 BHK",
  TWO_BHK: "2 BHK",
  THREE_BHK: "3 BHK+",
};

const TYPE_LABELS: Record<string, string> = {
  PG: "PG & Co-Living",
  APARTMENT: "Apartment",
  INDEPENDENT_HOUSE: "Independent House",
};

const GENDER_LABELS: Record<string, string> = {
  BOYS: "Boys",
  GIRLS: "Girls",
  CO_LIVING: "Co-Living",
  FAMILY: "Family & Professionals",
  ALL: "Open to All",
};

export function PgDetailClient({ initialPg }: { initialPg: PgListingDTO }) {
  const { user, shortlistIds, compareIds, toggleShortlist, toggleCompare, openLoginModal, showToast } =
    useApp();
  const [pg, setPg] = useState<PgListingDTO>(initialPg);
  const [activePhoto, setActivePhoto] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState(0);
  const [splitCount, setSplitCount] = useState(1);
  const [leaseTenure, setLeaseTenure] = useState<"6M" | "11M" | "FLEX">("11M");
  const [addTiffin, setAddTiffin] = useState(false);
  const [commuteMode, setCommuteMode] = useState<"WALK" | "METRO" | "CAB">("WALK");
  const [copiedLink, setCopiedLink] = useState(false);

  const [revealedPhone, setRevealedPhone] = useState<string | null>(
    initialPg.ownerPhoneRevealed ? initialPg.ownerPhone : null
  );
  const [revealing, setRevealing] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  // Review state
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revDuration, setRevDuration] = useState("6 months");
  const [revSubmitting, setRevSubmitting] = useState(false);

  const isShortlisted = shortlistIds.includes(pg.id);
  const isCompared = compareIds.includes(pg.id);

  const selectedOption = pg.sharingOptions[selectedOptionIdx] || pg.sharingOptions[0];
  const baseRent = selectedOption ? selectedOption.monthlyRent : pg.startingRent;
  const tenureMultiplier = leaseTenure === "FLEX" ? 1.06 : leaseTenure === "6M" ? 1.02 : 1;
  const addOnCost = !pg.foodIncluded && addTiffin ? 4500 : 0;
  const activeRent = Math.round(baseRent * tenureMultiplier) + addOnCost;
  const perPersonRent = Math.round(activeRent / splitCount);

  function computeCommuteMinutes(distanceKm: number): number {
    if (commuteMode === "WALK") return Math.max(2, Math.round(distanceKm * 12));
    if (commuteMode === "METRO") return Math.max(4, Math.round(distanceKm * 2.5 + 3));
    return Math.max(3, Math.round(distanceKm * 3.2));
  }

  const ratingBreakdown = useMemo(() => {
    if (pg.reviews.length === 0) {
      return [
        { label: "Cleanliness", score: 4.9 },
        { label: "Safety & Access", score: 4.9 },
        { label: pg.propertyType === "PG" ? "Meals & Kitchen" : "Kitchen & Utility", score: 4.8 },
        { label: "Value for Money", score: 4.8 },
      ];
    }
    const avgOf = (fn: (r: ReviewDTO) => number) =>
      Math.round((pg.reviews.reduce((s, r) => s + fn(r), 0) / pg.reviews.length) * 10) / 10;
    return [
      { label: "Cleanliness", score: avgOf((r) => r.cleanliness) },
      { label: "Safety & Access", score: avgOf((r) => r.safety) },
      { label: pg.propertyType === "PG" ? "Meals & Kitchen" : "Kitchen & Utility", score: avgOf((r) => r.food) },
      { label: "Value for Money", score: avgOf((r) => r.valueForMoney) },
    ];
  }, [pg.reviews, pg.propertyType]);

  async function handleCopyShare() {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      showToast("Listing link copied to clipboard!");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      showToast("Copy URL from address bar to share.");
    }
  }

  async function handleRevealPhone() {
    if (!user) {
      openLoginModal("TENANT", "Sign in to unlock the property owner's verified contact number.");
      return;
    }
    setRevealing(true);
    try {
      const res = await fetch(`/api/pgs/${pg.id}/reveal-phone`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data.ownerPhone) {
        setRevealedPhone(data.ownerPhone);
        showToast("Owner contact unlocked & logged!");
      } else {
        showToast(data.error || "Unable to reveal phone number.");
      }
    } finally {
      setRevealing(false);
    }
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      openLoginModal("TENANT", "Sign in to publish a verified resident review.");
      return;
    }
    if (revComment.trim().length < 5) {
      showToast("Please write at least 5 characters.");
      return;
    }
    setRevSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pgId: pg.id,
          rating: revRating,
          cleanliness: revRating,
          food: revRating,
          safety: revRating,
          valueForMoney: revRating,
          comment: revComment,
          stayDuration: revDuration,
        }),
      });
      const data = await res.json();
      if (res.ok && data.review) {
        const nextReviews: ReviewDTO[] = [data.review, ...pg.reviews];
        const avg =
          Math.round((nextReviews.reduce((s, r) => s + r.rating, 0) / nextReviews.length) * 10) /
          10;
        setPg({ ...pg, reviews: nextReviews, reviewCount: nextReviews.length, avgRating: avg });
        setRevComment("");
        showToast("Thank you! Your review has been published.");
      } else {
        showToast(data.error || "Failed to post review");
      }
    } finally {
      setRevSubmitting(false);
    }
  }

  const amenities = [
    { label: "Meals Included", ok: pg.foodIncluded, icon: Utensils },
    { label: "Air Conditioning (AC)", ok: pg.ac, icon: Wind },
    { label: "High-Speed WiFi", ok: pg.wifi, icon: Wifi },
    { label: "Attached Washroom", ok: pg.attachedWashroom, icon: ShowerHead },
    { label: "Laundry Service", ok: pg.laundry, icon: WashingMachine },
    { label: "Parking", ok: pg.parking, icon: Car },
    { label: "Power Backup", ok: pg.powerBackup, icon: Zap },
    { label: "24x7 CCTV Security", ok: pg.cctv, icon: ShieldCheck },
  ];

  const sectionTabs = [
    { id: "overview", label: "Overview" },
    { id: "rooms", label: pg.propertyType === "PG" ? "Rooms & Rent" : "Units & Rent" },
    { id: "amenities", label: "Amenities" },
    { id: "dining", label: pg.propertyType === "PG" ? "Meal Menu" : "Kitchen & Dining" },
    { id: "location", label: "Location & Map" },
    { id: "reviews", label: `Reviews (${pg.reviews.length})` },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Top Breadcrumb + Share Actions */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Link href="/" className="hover:text-brand-600">
            Home
          </Link>
          <span>/</span>
          <Link href={`/search?city=${encodeURIComponent(pg.city)}`} className="hover:text-brand-600">
            {pg.city} Homes
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-800">{pg.locality}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-100 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition hover:border-brand-400 hover:text-brand-600"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Share2 className="h-3.5 w-3.5" />}
            {copiedLink ? "Link Copied" : "Share"}
          </button>
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-brand-700 ring-1 ring-indigo-200">
            <ShieldCheck className="h-3.5 w-3.5" /> Verified {TYPE_LABELS[pg.propertyType] || "Residence"}
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Columns */}
        <div className="space-y-6 lg:col-span-8">
          {/* Bento Photo Gallery */}
          <div className="overflow-hidden rounded-3xl border border-indigo-100 bg-white p-3 shadow-sm">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <div
                onClick={() => setLightboxOpen(true)}
                className={`relative cursor-pointer overflow-hidden rounded-2xl bg-slate-100 ${
                  pg.photos.length > 1 ? "h-72 sm:col-span-8 sm:h-96" : "h-72 sm:col-span-12 sm:h-96"
                }`}
              >
                <img
                  src={pg.photos[activePhoto] || pg.photos[0]}
                  alt={pg.title}
                  className="h-full w-full object-cover transition duration-500 hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/70 to-transparent" />
                <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#0f172a]/90 px-3 py-1 text-xs font-bold text-amber-300 backdrop-blur">
                    {TYPE_LABELS[pg.propertyType] || "PG"} • {GENDER_LABELS[pg.gender] || "All"}
                  </span>
                  {pg.isFieldVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white shadow">
                      <ShieldCheck className="h-3.5 w-3.5" /> Field Verified
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-950/80 px-3.5 py-2 text-xs font-bold text-white backdrop-blur transition hover:bg-slate-950"
                >
                  <Images className="h-3.5 w-3.5 text-amber-300" /> View {pg.photos.length} Photos
                </button>
              </div>

              {pg.photos.length > 1 && (
                <div className="grid grid-cols-4 gap-2 sm:col-span-4 sm:grid-cols-1 sm:grid-rows-2">
                  {pg.photos.slice(1, 3).map((url, i) => {
                    const realIdx = i + 1;
                    return (
                      <button
                        key={url + realIdx}
                        type="button"
                        onClick={() => setActivePhoto(realIdx)}
                        className={`relative h-20 overflow-hidden rounded-2xl border-2 transition sm:h-full ${
                          activePhoto === realIdx
                            ? "border-brand-500 ring-2 ring-brand-200"
                            : "border-transparent opacity-90 hover:opacity-100"
                        }`}
                      >
                        <img src={url} alt={`Photo ${realIdx + 1}`} className="h-full w-full object-cover" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {pg.photos.length > 3 && (
              <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
                {pg.photos.map((url, idx) => (
                  <button
                    key={url + idx}
                    type="button"
                    onClick={() => setActivePhoto(idx)}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      activePhoto === idx ? "border-brand-500" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={url} alt={`Photo ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Section Quick-Jump Pills */}
          <div className="sticky top-[6.2rem] z-20 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-indigo-100 bg-white/95 p-1.5 shadow-sm backdrop-blur-md">
            {sectionTabs.map((t) => (
              <a
                key={t.id}
                href={`#${t.id}`}
                className="shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-indigo-50 hover:text-brand-700"
              >
                {t.label}
              </a>
            ))}
          </div>

          {/* Overview Header + Trust Highlight Strip */}
          <div id="overview" className="scroll-mt-32 rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  {pg.title}
                </h1>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
                  <MapPin className="h-4 w-4 text-brand-500" />
                  {pg.address} ({pg.pincode})
                </p>
                <p className="mt-1 text-xs font-bold text-brand-600">
                  {pg.distanceToLandmarkKm} km from {pg.nearestCollegeOrOffice}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-50 px-3.5 py-2 text-sm font-extrabold text-amber-800 ring-1 ring-amber-200">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {pg.avgRating > 0 ? pg.avgRating.toFixed(1) : "New"}
                  <span className="text-xs font-semibold text-amber-700">({pg.reviewCount})</span>
                </span>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700">{pg.description}</p>

            {/* 4 Attractive Feature Callouts */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl bg-indigo-50/70 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand-600">
                  Brokerage
                </p>
                <p className="mt-0.5 text-sm font-black text-slate-900">₹0 Direct Owner</p>
              </div>
              <div className="rounded-2xl bg-amber-50/70 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  Notice Period
                </p>
                <p className="mt-0.5 text-sm font-black text-slate-900">{pg.noticePeriodDays} Days</p>
              </div>
              <div className="rounded-2xl bg-emerald-50/70 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Gate Access
                </p>
                <p className="mt-0.5 text-sm font-black text-slate-900">{pg.curfewTime}</p>
              </div>
              <div className="rounded-2xl bg-slate-100 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  Availability
                </p>
                <p className="mt-0.5 text-sm font-black text-slate-900">
                  {pg.totalAvailableBeds} Ready Now
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Room / Unit Configuration Cards */}
          <div id="rooms" className="scroll-mt-32 rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {pg.propertyType === "PG"
                    ? "Room Sharing & Monthly Rent"
                    : "Select Configuration to Calculate Move-In"}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Click any card below to update the Move-In Estimator &amp; Flatmate Splitter.
                </p>
              </div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-brand-700">
                Deposit: ₹{pg.securityDeposit.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {pg.sharingOptions.map((opt, idx) => {
                const isSelected = idx === selectedOptionIdx;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedOptionIdx(idx)}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                      isSelected
                        ? "border-brand-500 bg-indigo-50/70 ring-2 ring-brand-200 shadow-sm"
                        : "border-slate-200 bg-slate-50/60 hover:border-brand-300 hover:bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-extrabold text-slate-900">
                          {SHARING_LABELS[opt.sharingType] || opt.sharingType}
                        </p>
                        {isSelected && (
                          <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {opt.acAvailable ? "AC" : "Non-AC"} •{" "}
                        {opt.attachedWashroom ? "Attached Bath" : "Shared Bath"}
                        {opt.roomSizeSqFt ? ` • ${opt.roomSizeSqFt} sq.ft` : ""}
                      </p>
                      <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                        <BedDouble className="h-3.5 w-3.5" />
                        {opt.availableBeds} / {opt.totalBeds}{" "}
                        {pg.propertyType === "PG" ? "beds available" : "units available"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-black text-brand-700">
                        ₹{opt.monthlyRent.toLocaleString("en-IN")}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {pg.propertyType === "PG" ? "per bed / mo" : "per month"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amenities */}
          <div id="amenities" className="scroll-mt-32 rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900">Property Amenities</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {amenities.map((am) => (
                <div
                  key={am.label}
                  className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-xs font-semibold ${
                    am.ok
                      ? "border-indigo-100 bg-indigo-50/40 text-slate-800"
                      : "border-slate-100 bg-slate-50 text-slate-400 line-through"
                  }`}
                >
                  <am.icon className={`h-4 w-4 shrink-0 ${am.ok ? "text-brand-600" : "text-slate-300"}`} />
                  <span>{am.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Dining / Kitchen */}
          <div id="dining" className="scroll-mt-32 rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-900">
                {pg.propertyType === "PG" ? "Food & Weekly Meal Menu" : "Kitchen & Dining Setup"}
              </h2>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-brand-700">
                {pg.foodIncluded ? `Meals Included (${pg.foodType})` : pg.foodType}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                { title: pg.propertyType === "PG" ? "Breakfast" : "Kitchen Setup", val: pg.foodMenu.breakfast },
                { title: pg.propertyType === "PG" ? "Lunch" : "Appliances & Dining", val: pg.foodMenu.lunch },
                { title: pg.propertyType === "PG" ? "Evening Snacks" : "Balcony / Lounge", val: pg.foodMenu.snacks },
                { title: pg.propertyType === "PG" ? "Dinner" : "Dining / Tiffin Options", val: pg.foodMenu.dinner },
              ].map((meal) => (
                <div key={meal.title} className="rounded-2xl border border-indigo-50 bg-slate-50/80 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    {meal.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{meal.val}</p>
                </div>
              ))}
            </div>
            {pg.foodMenu.specialSunday && (
              <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
                <strong>Sunday Special:</strong> {pg.foodMenu.specialSunday}
              </p>
            )}
          </div>

          {/* House Rules */}
          <div className="rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">House Rules &amp; Access</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                <Clock className="h-3.5 w-3.5 text-brand-500" /> {pg.curfewTime}
              </span>
            </div>
            <ul className="mt-4 space-y-2">
              {pg.houseRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Location Map, Interactive Commute Switcher & Neighbourhood Score */}
          <div id="location" className="scroll-mt-32 rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Location, Live Commute &amp; Neighbourhood
                </h2>
                <p className="text-xs text-slate-500">
                  Switch travel mode to estimate real door-to-hub commute time.
                </p>
              </div>
              <div className="inline-flex rounded-2xl border border-indigo-100 bg-indigo-50/70 p-1">
                {(
                  [
                    { id: "WALK", label: "Walk", icon: Footprints },
                    { id: "METRO", label: "Metro", icon: TrainFront },
                    { id: "CAB", label: "Drive / Cab", icon: Car },
                  ] as const
                ).map((m) => {
                  const active = commuteMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setCommuteMode(m.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        active
                          ? "bg-indigo-950 text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <m.icon className={`h-3.5 w-3.5 ${active ? "text-amber-300" : "text-brand-600"}`} />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <PgMap pgs={[pg]} activePgId={pg.id} heightClass="h-72" />

            {/* Primary Landmark Commute Banner + Neighbourhood Scores */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#0f172a] to-[#1e1b4b] p-4 text-white sm:col-span-5">
                <div className="min-w-0 pr-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    Primary Landmark
                  </p>
                  <p className="truncate text-sm font-extrabold">{pg.nearestCollegeOrOffice}</p>
                  <p className="text-[11px] text-indigo-200">{pg.distanceToLandmarkKm} km away</p>
                </div>
                <div className="shrink-0 rounded-2xl bg-white/10 px-3 py-2 text-center backdrop-blur">
                  <p className="text-lg font-black text-amber-300">
                    ~{computeCommuteMinutes(pg.distanceToLandmarkKm)}m
                  </p>
                  <p className="text-[9px] font-bold uppercase text-indigo-100">{commuteMode}</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 sm:col-span-7">
                {[
                  { label: "Transit", score: "9.4" },
                  { label: "Walkability", score: "9.1" },
                  { label: "Safety", score: "9.5" },
                  { label: "Lifestyle", score: "9.2" },
                ].map((n) => (
                  <div
                    key={n.label}
                    className="flex flex-col items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50/40 p-2.5 text-center"
                  >
                    <p className="text-base font-black text-brand-700">{n.score}</p>
                    <p className="text-[10px] font-bold text-slate-500">{n.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {pg.nearbyPlaces.map((np) => (
                <div
                  key={np.id}
                  className="flex items-center justify-between rounded-2xl border border-indigo-100 px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase text-brand-600">{np.category}</p>
                    <p className="truncate text-xs font-bold text-slate-800">{np.name}</p>
                  </div>
                  <div className="ml-2 shrink-0 text-right">
                    <p className="text-xs font-extrabold text-slate-900">{np.distanceKm} km</p>
                    <p className="flex items-center justify-end gap-0.5 text-[10px] font-bold text-brand-600">
                      <Navigation className="h-2.5 w-2.5" /> ~{computeCommuteMinutes(np.distanceKm)} min
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews + Visual Rating Bars */}
          <div id="reviews" className="scroll-mt-32 rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-900">
                Resident Ratings &amp; Reviews ({pg.reviews.length})
              </h2>
              <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {pg.avgRating > 0 ? pg.avgRating.toFixed(1) : "4.9"} / 5.0
              </span>
            </div>

            {/* Category Progress Bars */}
            <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
              {ratingBreakdown.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>{item.label}</span>
                    <span className="text-brand-700">{item.score.toFixed(1)}</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-indigo-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-500 to-amber-400"
                      style={{ width: `${Math.min(100, (item.score / 5) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {pg.reviews.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No written reviews yet. Schedule a visit or share your experience below!
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {pg.reviews.map((rev) => (
                  <div key={rev.id} className="rounded-2xl border border-indigo-50 bg-slate-50/70 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{rev.tenantName}</p>
                        <p className="text-[11px] text-slate-500">
                          {rev.tenantOccupation || "Verified Resident"}
                          {rev.stayDuration ? ` • Stayed ${rev.stayDuration}` : ""}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {rev.rating}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Add Review Form */}
            <form onSubmit={handleReviewSubmit} className="mt-5 rounded-2xl border border-indigo-100 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Write a Resident Review
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} ★ Rating
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={revDuration}
                  onChange={(e) => setRevDuration(e.target.value)}
                  placeholder="Stay duration (e.g. 6 months)"
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share how the rooms, amenities, safety, or landlord support were..."
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                disabled={revSubmitting}
                className="mt-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600"
              >
                {revSubmitting ? "Posting..." : "Post Review"}
              </button>
            </form>
          </div>
        </div>

        {/* Right Interactive Booking & Split Calculator Sticky Sidebar (4 Columns) */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 space-y-4">
            <div className="overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-xl shadow-indigo-950/5">
              {/* Midnight Sapphire Card Header */}
              <div className="bg-gradient-to-r from-[#0f172a] via-[#1e1b4b] to-brand-700 p-5 text-white">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                    {selectedOption ? SHARING_LABELS[selectedOption.sharingType] : "Monthly Rent"}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white">
                    <Sparkles className="h-3 w-3 text-amber-300" /> ₹0 Brokerage
                  </span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="text-3xl font-black">
                    ₹{activeRent.toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs text-indigo-200">/ month</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-emerald-300">
                  {pg.totalAvailableBeds}{" "}
                  {pg.propertyType === "PG" ? "beds vacant" : "units ready"} • Direct Owner
                </p>
              </div>

              <div className="p-5">
                {/* Quick Room/Unit Selector */}
                {pg.sharingOptions.length > 1 && (
                  <div className="mb-4">
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Choose Configuration
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {pg.sharingOptions.map((opt, idx) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedOptionIdx(idx)}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                            idx === selectedOptionIdx
                              ? "border-brand-600 bg-brand-600 text-white shadow-xs"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-indigo-50"
                          }`}
                        >
                          {SHORT_LABELS[opt.sharingType] || opt.sharingType}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactive Lease Tenure & Optional Meal Add-On */}
                <div className="mb-4 space-y-2.5">
                  <div>
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Lease Tenure Plan
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: "11M", label: "11 Mo (Best)" },
                          { id: "6M", label: "6 Months" },
                          { id: "FLEX", label: "Monthly Flex" },
                        ] as const
                      ).map((plan) => (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setLeaseTenure(plan.id)}
                          className={`rounded-xl border py-1.5 text-[11px] font-bold transition ${
                            leaseTenure === plan.id
                              ? "border-indigo-950 bg-indigo-950 text-white"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-indigo-50"
                          }`}
                        >
                          {plan.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {!pg.foodIncluded && (
                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/40 px-3 py-2 text-xs">
                      <span className="font-semibold text-slate-700">
                        Add Chef Tiffin Plan (+₹4,500/mo)
                      </span>
                      <input
                        type="checkbox"
                        checked={addTiffin}
                        onChange={(e) => setAddTiffin(e.target.checked)}
                        className="h-4 w-4 accent-brand-600"
                      />
                    </label>
                  )}
                </div>

                {/* Interactive Flatmate / Split Calculator */}
                <div className="mb-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                      <Users className="h-3.5 w-3.5 text-brand-600" /> Rent Split Estimator
                    </span>
                    <div className="flex gap-1">
                      {[1, 2, 3].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setSplitCount(n)}
                          className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold transition ${
                            splitCount === n
                              ? "bg-brand-600 text-white"
                              : "bg-white text-slate-600 hover:bg-indigo-100"
                          }`}
                        >
                          {n}x
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">
                    {splitCount === 1
                      ? "Solo rent:"
                      : `Split across ${splitCount} residents:`}{" "}
                    <strong className="text-brand-700">
                      ₹{perPersonRent.toLocaleString("en-IN")} / person
                    </strong>
                  </p>
                </div>

                {/* Live Move-In Breakdown */}
                <div className="space-y-1.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-3 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Selected Monthly Rent</span>
                    <span className="font-bold text-slate-900">
                      ₹{activeRent.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Refundable Security Deposit</span>
                    <span className="font-bold text-slate-900">
                      ₹{pg.securityDeposit.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-emerald-700">
                    <span>You Save vs Traditional Broker</span>
                    <span className="font-extrabold">
                      ₹{activeRent.toLocaleString("en-IN")} Saved
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-1.5 font-extrabold text-slate-900">
                    <span>Est. Move-In Total</span>
                    <span>₹{(activeRent + pg.securityDeposit).toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {/* Book Visit CTA */}
                <button
                  type="button"
                  onClick={() => setVisitOpen(true)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#1e1b4b] to-brand-600 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:brightness-110"
                >
                  <CalendarCheck className="h-4 w-4 text-amber-300" /> Book a Free Visit
                </button>

                {/* Owner Phone Gate */}
                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-xs font-bold text-slate-700">Property Owner: {pg.ownerName}</p>
                  {user && revealedPhone ? (
                    <div className="mt-2 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-emerald-800 ring-1 ring-emerald-200">
                      <span className="flex items-center gap-1.5 text-sm font-extrabold">
                        <Phone className="h-4 w-4" /> {revealedPhone}
                      </span>
                      <a
                        href={`tel:${revealedPhone}`}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        Call
                      </a>
                    </div>
                  ) : (
                    <div className="mt-2 space-y-2">
                      <p className="flex items-center gap-1.5 text-xs font-mono text-slate-500">
                        <Lock className="h-3.5 w-3.5 text-amber-500" /> {pg.ownerPhone}
                      </p>
                      <button
                        type="button"
                        onClick={handleRevealPhone}
                        disabled={revealing}
                        className="w-full rounded-xl border border-brand-300 bg-white py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-50"
                      >
                        {user
                          ? revealing
                            ? "Unlocking..."
                            : "View Owner Phone Number"
                          : "Sign In to View Owner Number"}
                      </button>
                    </div>
                  )}
                </div>

                {/* Shortlist / Compare / Report */}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleShortlist(pg.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                      isShortlisted
                        ? "border-coral-500 bg-orange-50 text-coral-600"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isShortlisted ? "fill-current" : ""}`} />
                    {isShortlisted ? "Shortlisted" : "Shortlist"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCompare(pg.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                      isCompared
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <GitCompareArrows className="h-4 w-4" />
                    {isCompared ? "In Compare" : "Compare"}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600"
                >
                  <Flag className="h-3.5 w-3.5" /> Report incorrect info or policy violation
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BookVisitModal
        pg={pg}
        defaultSharingType={selectedOption?.sharingType}
        open={visitOpen}
        onClose={() => setVisitOpen(false)}
      />
      <ReportModal pgId={pg.id} pgTitle={pg.title} open={reportOpen} onClose={() => setReportOpen(false)} />

      {/* Fullscreen Photo Lightbox Modal */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
            aria-label="Close gallery"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[85vh] w-full max-w-4xl items-center justify-center"
          >
            {pg.photos.length > 1 && (
              <button
                type="button"
                onClick={() => setActivePhoto((i) => (i - 1 + pg.photos.length) % pg.photos.length)}
                className="absolute left-3 rounded-full bg-black/70 p-2.5 text-white hover:bg-black"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            <img
              src={pg.photos[activePhoto] || pg.photos[0]}
              alt={pg.title}
              className="max-h-[82vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            {pg.photos.length > 1 && (
              <button
                type="button"
                onClick={() => setActivePhoto((i) => (i + 1) % pg.photos.length)}
                className="absolute right-3 rounded-full bg-black/70 p-2.5 text-white hover:bg-black"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

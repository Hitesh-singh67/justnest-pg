"use client";

import React, { useState } from "react";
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
  GitCompareArrows,
  Heart,
  Images,
  Lock,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  ShowerHead,
  Star,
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

  async function handleRevealPhone() {
    if (!user) {
      openLoginModal("TENANT", "Verify your phone with OTP to unlock the PG owner's phone number.");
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
      openLoginModal("TENANT", "Login with Phone OTP to submit a PG review.");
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
        showToast("Thank you! Your PG review has been published.");
      } else {
        showToast(data.error || "Failed to post review");
      }
    } finally {
      setRevSubmitting(false);
    }
  }

  const amenities = [
    { label: "Food Included", ok: pg.foodIncluded, icon: Utensils },
    { label: "Air Conditioning (AC)", ok: pg.ac, icon: Wind },
    { label: "High-Speed WiFi", ok: pg.wifi, icon: Wifi },
    { label: "Attached Washroom", ok: pg.attachedWashroom, icon: ShowerHead },
    { label: "Laundry Service", ok: pg.laundry, icon: WashingMachine },
    { label: "Parking", ok: pg.parking, icon: Car },
    { label: "Power Backup", ok: pg.powerBackup, icon: Zap },
    { label: "24x7 CCTV Security", ok: pg.cctv, icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Breadcrumb */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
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
        <span className="text-[11px] font-semibold text-emerald-700">
          Verified {TYPE_LABELS[pg.propertyType] || "Residence"}
        </span>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Columns */}
        <div className="space-y-6 lg:col-span-8">
          {/* Bento Photo Gallery */}
          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white p-3 shadow-sm">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <div
                onClick={() => setLightboxOpen(true)}
                className={`relative cursor-pointer overflow-hidden rounded-2xl bg-stone-100 ${
                  pg.photos.length > 1 ? "h-72 sm:col-span-8 sm:h-96" : "h-72 sm:col-span-12 sm:h-96"
                }`}
              >
                <img
                  src={pg.photos[activePhoto] || pg.photos[0]}
                  alt={pg.title}
                  className="h-full w-full object-cover transition duration-500 hover:scale-105"
                />
                <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#061c1a]/90 px-3 py-1 text-xs font-bold text-[#e8b86d] backdrop-blur">
                    {TYPE_LABELS[pg.propertyType] || "PG"} • {GENDER_LABELS[pg.gender] || "All"}
                  </span>
                  {pg.isFieldVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                      <ShieldCheck className="h-3.5 w-3.5" /> Verified Listing
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-black/75 px-3 py-1.5 text-xs font-bold text-white backdrop-blur hover:bg-black"
                >
                  <Images className="h-3.5 w-3.5 text-[#e8b86d]" /> View {pg.photos.length} Photos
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

          {/* Overview Header */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{pg.title}</h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                  <MapPin className="h-4 w-4 text-brand-500" />
                  {pg.address} ({pg.pincode})
                </p>
                <p className="mt-1 text-xs font-semibold text-brand-700">
                  {pg.distanceToLandmarkKm} km from {pg.nearestCollegeOrOffice}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-3 py-1.5 text-sm font-extrabold text-amber-700 ring-1 ring-amber-200">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {pg.avgRating > 0 ? pg.avgRating.toFixed(1) : "New"}
                  <span className="text-xs font-medium text-amber-600">({pg.reviewCount})</span>
                </span>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-700">{pg.description}</p>
          </div>

          {/* Rent Per Sharing Type */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900">
              {pg.propertyType === "PG"
                ? "Room Sharing & Monthly Rent"
                : "Unit Configurations & Monthly Rent"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Security Deposit: <strong className="text-slate-800">₹{pg.securityDeposit.toLocaleString("en-IN")}</strong> • Notice Period:{" "}
              <strong className="text-slate-800">{pg.noticePeriodDays} days</strong>
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {pg.sharingOptions.map((opt) => (
                <div
                  key={opt.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {SHARING_LABELS[opt.sharingType]}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {opt.acAvailable ? "AC" : "Non-AC"} •{" "}
                      {opt.attachedWashroom ? "Attached Washroom" : "Common Washroom"}
                      {opt.roomSizeSqFt ? ` • ${opt.roomSizeSqFt} sq.ft` : ""}
                    </p>
                    <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <BedDouble className="h-3.5 w-3.5" />
                      {opt.availableBeds} / {opt.totalBeds}{" "}
                      {pg.propertyType === "PG" ? "beds available" : "units available"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-brand-700">
                      ₹{opt.monthlyRent.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {pg.propertyType === "PG" ? "per bed / mo" : "per month"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900">Property Amenities</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {amenities.map((am) => (
                <div
                  key={am.label}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs font-semibold ${
                    am.ok
                      ? "border-emerald-200 bg-emerald-50/50 text-slate-800"
                      : "border-slate-100 bg-slate-50 text-slate-400 line-through"
                  }`}
                >
                  <am.icon className={`h-4 w-4 shrink-0 ${am.ok ? "text-emerald-600" : "text-slate-300"}`} />
                  <span>{am.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Food Menu */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-900">Food &amp; Meal Menu</h2>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {pg.foodIncluded ? `Meals Included (${pg.foodType})` : `Optional Tiffin (${pg.foodType})`}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                { title: "Breakfast", val: pg.foodMenu.breakfast },
                { title: "Lunch", val: pg.foodMenu.lunch },
                { title: "Evening Snacks", val: pg.foodMenu.snacks },
                { title: "Dinner", val: pg.foodMenu.dinner },
              ].map((meal) => (
                <div key={meal.title} className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    {meal.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{meal.val}</p>
                </div>
              ))}
            </div>
            {pg.foodMenu.specialSunday && (
              <p className="mt-3 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800">
                <strong>Sunday Special:</strong> {pg.foodMenu.specialSunday}
              </p>
            )}
          </div>

          {/* House Rules & Curfew */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">House Rules &amp; Curfew</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                <Clock className="h-3.5 w-3.5 text-brand-500" /> Curfew: {pg.curfewTime}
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

          {/* Location Map & Nearby Places */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-extrabold text-slate-900">
              Location &amp; Nearby Colleges, Offices &amp; Metro
            </h2>
            <PgMap pgs={[pg]} activePgId={pg.id} heightClass="h-72" />
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {pg.nearbyPlaces.map((np) => (
                <div
                  key={np.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase text-brand-600">{np.category}</p>
                    <p className="truncate text-xs font-bold text-slate-800">{np.name}</p>
                  </div>
                  <div className="ml-2 shrink-0 text-right">
                    <p className="text-xs font-extrabold text-slate-900">{np.distanceKm} km</p>
                    <p className="flex items-center gap-0.5 text-[10px] text-slate-500">
                      <Navigation className="h-2.5 w-2.5" /> {np.walkMinutes} min
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900">
              Tenant Reviews ({pg.reviews.length})
            </h2>

            {pg.reviews.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">
                No reviews yet. Stayed here? Share your feedback below!
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {pg.reviews.map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{rev.tenantName}</p>
                        <p className="text-xs text-slate-500">
                          {rev.tenantOccupation || "Verified Resident"}
                          {rev.stayDuration ? ` • Stayed ${rev.stayDuration}` : ""}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                        <Star className="h-3 w-3 fill-current" /> {rev.rating}.0
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Write a Review
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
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
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share your honest experience about food, WiFi, rooms, and owner..."
                className="mt-2.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                disabled={revSubmitting}
                className="mt-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                {revSubmitting ? "Posting..." : "Post Review"}
              </button>
            </form>
          </div>
        </div>

        {/* Right Sticky Action Card (4 Columns) */}
        <div className="lg:col-span-4">
          <div className="sticky top-20 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Monthly Rent Starts At
              </p>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-slate-900">
                  ₹{pg.startingRent.toLocaleString("en-IN")}
                </span>
                <span className="text-sm text-slate-500">/ month</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-emerald-600">
                {pg.totalAvailableBeds}{" "}
                {pg.propertyType === "PG" ? "beds vacant" : "units ready"} across{" "}
                {pg.sharingOptions.length} option{pg.sharingOptions.length > 1 ? "s" : ""} • Zero Brokerage
              </p>

              {/* Transparent Move-In Cost Breakdown */}
              <div className="mt-4 space-y-1.5 rounded-2xl border border-stone-200/80 bg-stone-50/80 p-3 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Starting Monthly Rent</span>
                  <span className="font-bold text-slate-900">
                    ₹{pg.startingRent.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Refundable Security Deposit</span>
                  <span className="font-bold text-slate-900">
                    ₹{pg.securityDeposit.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-emerald-700">
                  <span>JustNest Brokerage Fee</span>
                  <span className="font-extrabold">₹0 (Free)</span>
                </div>
                <div className="flex items-center justify-between border-t border-stone-200 pt-1.5 font-extrabold text-[#061c1a]">
                  <span>Est. Move-In Total</span>
                  <span>₹{(pg.startingRent + pg.securityDeposit).toLocaleString("en-IN")}</span>
                </div>
              </div>

              {/* Book Visit CTA */}
              <button
                type="button"
                onClick={() => setVisitOpen(true)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 py-3 text-sm font-bold text-white shadow-md transition hover:from-brand-600 hover:to-brand-700"
              >
                <CalendarCheck className="h-4 w-4" /> Book a Free Visit
              </button>

              {/* Owner Phone Gate (Shown ONLY to logged-in users) */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-bold text-slate-700">Property Owner: {pg.ownerName}</p>
                {user && revealedPhone ? (
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800 ring-1 ring-emerald-200">
                    <span className="flex items-center gap-1.5 text-sm font-extrabold">
                      <Phone className="h-4 w-4" /> {revealedPhone}
                    </span>
                    <a
                      href={`tel:${revealedPhone}`}
                      className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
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
                      className="w-full rounded-lg border border-brand-300 bg-white py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-50"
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
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${
                    isShortlisted
                      ? "border-coral-500 bg-coral-500/10 text-coral-600"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isShortlisted ? "fill-current" : ""}`} />
                  {isShortlisted ? "Shortlisted" : "Shortlist"}
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(pg.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${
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

      <BookVisitModal pg={pg} open={visitOpen} onClose={() => setVisitOpen(false)} />
      <ReportModal pgId={pg.id} pgTitle={pg.title} open={reportOpen} onClose={() => setReportOpen(false)} />

      {/* Fullscreen Photo Lightbox Modal */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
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

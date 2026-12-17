"use client";

import React, { useState } from "react";
import { AlertCircle, ImagePlus, Plus, ShieldCheck, Trash2, Upload } from "lucide-react";
import { DELHI_NCR_CITIES } from "@/lib/geo";
import { validatePgOnlyContent } from "@/lib/pg-validator";
import type { PgGender, PgListingDTO, SharingType } from "@/lib/types";

interface SharingDraft {
  sharingType: SharingType;
  monthlyRent: number;
  totalBeds: number;
  availableBeds: number;
  acAvailable: boolean;
  attachedWashroom: boolean;
}

const CITY_DEFAULTS: Record<string, { lat: number; lng: number; landmark: string; pincode: string }> = {
  Delhi: { lat: 28.6836, lng: 77.2054, landmark: "Delhi University (North Campus)", pincode: "110007" },
  Gurugram: { lat: 28.493, lng: 77.092, landmark: "DLF Cyber City (Phase 2 & 3)", pincode: "122002" },
  Noida: { lat: 28.6261, lng: 77.3672, landmark: "Noida Sector 62 IT Hub / JIIT", pincode: "201309" },
  "Greater Noida": { lat: 28.4705, lng: 77.4889, landmark: "Knowledge Park II & III (Sharda / Galgotias)", pincode: "201310" },
  Ghaziabad: { lat: 28.6442, lng: 77.3621, landmark: "Indirapuram / Vaishali Metro", pincode: "201014" },
  Faridabad: { lat: 28.3979, lng: 77.3182, landmark: "Sector 15 / Bata Chowk Metro", pincode: "121007" },
  Meerut: { lat: 28.975, lng: 77.645, landmark: "MIET (Meerut Institute of Engineering & Technology)", pincode: "250110" },
};

export function OwnerPgForm({
  editingPg,
  onSaved,
  onCancel,
}: {
  editingPg?: PgListingDTO | null;
  onSaved: (pg: PgListingDTO) => void;
  onCancel?: () => void;
}) {
  const isEditing = Boolean(editingPg);
  const [title, setTitle] = useState(editingPg?.title || "");
  const [description, setDescription] = useState(editingPg?.description || "");
  const [gender, setGender] = useState<PgGender>(editingPg?.gender || "BOYS");
  const [city, setCity] = useState(editingPg?.city || "Meerut");
  const [locality, setLocality] = useState(editingPg?.locality || "");
  const [address, setAddress] = useState(editingPg?.address || "");
  const [pincode, setPincode] = useState(editingPg?.pincode || "250110");
  const [latitude, setLatitude] = useState(editingPg?.latitude || 28.975);
  const [longitude, setLongitude] = useState(editingPg?.longitude || 77.645);
  const [nearestCollegeOrOffice, setNearestCollegeOrOffice] = useState(
    editingPg?.nearestCollegeOrOffice || CITY_DEFAULTS.Meerut.landmark
  );
  const [distanceToLandmarkKm, setDistanceToLandmarkKm] = useState(
    editingPg?.distanceToLandmarkKm || 0.8
  );
  const [securityDeposit, setSecurityDeposit] = useState(editingPg?.securityDeposit || 6000);
  const [curfewTime, setCurfewTime] = useState(editingPg?.curfewTime || "10:30 PM");
  const [foodIncluded, setFoodIncluded] = useState(editingPg?.foodIncluded ?? true);
  const [foodType, setFoodType] = useState(editingPg?.foodType || "Veg");
  const [breakfast, setBreakfast] = useState(editingPg?.foodMenu.breakfast || "Paratha / Poha + Tea");
  const [lunch, setLunch] = useState(editingPg?.foodMenu.lunch || "Dal, Sabzi, 4 Roti, Rice");
  const [snacks, setSnacks] = useState(editingPg?.foodMenu.snacks || "Evening Tea + Biscuits");
  const [dinner, setDinner] = useState(editingPg?.foodMenu.dinner || "Paneer/Dal, Sabzi, Roti, Rice");
  const [ac, setAc] = useState(editingPg?.ac ?? true);
  const [wifi, setWifi] = useState(editingPg?.wifi ?? true);
  const [attachedWashroom, setAttachedWashroom] = useState(editingPg?.attachedWashroom ?? true);
  const [laundry, setLaundry] = useState(editingPg?.laundry ?? true);
  const [parking, setParking] = useState(editingPg?.parking ?? false);
  const [photos, setPhotos] = useState<string[]>(
    editingPg?.photos?.length
      ? editingPg.photos
      : ["https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80"]
  );
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [rulesText, setRulesText] = useState(
    editingPg?.houseRules.join("\n") ||
      "Only students or working professionals allowed\nNo smoking or alcohol inside PG\n30 days prior notice before vacating bed"
  );
  const [sharingOptions, setSharingOptions] = useState<SharingDraft[]>(
    editingPg?.sharingOptions.map((s) => ({
      sharingType: s.sharingType,
      monthlyRent: s.monthlyRent,
      totalBeds: s.totalBeds,
      availableBeds: s.availableBeds,
      acAvailable: s.acAvailable,
      attachedWashroom: s.attachedWashroom,
    })) || [
      {
        sharingType: "DOUBLE",
        monthlyRent: 7500,
        totalBeds: 16,
        availableBeds: 4,
        acAvailable: true,
        attachedWashroom: true,
      },
    ]
  );
  const [pgOnlyConfirmed, setPgOnlyConfirmed] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  function handleCityChange(nextCity: string) {
    setCity(nextCity);
    const def = CITY_DEFAULTS[nextCity];
    if (def && !isEditing) {
      setLatitude(def.lat);
      setLongitude(def.lng);
      setNearestCollegeOrOffice(def.landmark);
      setPincode(def.pincode);
    }
  }

  function addSharingRow() {
    const used = new Set(sharingOptions.map((s) => s.sharingType));
    const available: SharingType[] = ["SINGLE", "DOUBLE", "TRIPLE", "FOUR_PLUS"];
    const nextType = available.find((t) => !used.has(t));
    if (!nextType) return;
    setSharingOptions((prev) => [
      ...prev,
      {
        sharingType: nextType,
        monthlyRent: 6500,
        totalBeds: 10,
        availableBeds: 3,
        acAvailable: ac,
        attachedWashroom,
      },
    ]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors([]);

    const check = validatePgOnlyContent({
      propertyType: "PG",
      pgOnlyConfirmed,
      title,
      description,
      sharingOptions,
    });
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && editingPg) {
        const res = await fetch(`/api/pgs/${editingPg.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            description,
            securityDeposit: Number(securityDeposit),
            curfewTime,
            foodIncluded,
            ac,
            wifi,
            attachedWashroom,
            laundry,
            parking,
            sharingOptions,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrors(data.errors || [data.error || "Failed to update PG"]);
          return;
        }
        onSaved(data.pg);
      } else {
        const payload = {
          propertyType: "PG",
          pgOnlyConfirmed,
          title,
          description,
          gender,
          city,
          locality,
          address,
          pincode,
          latitude: Number(latitude),
          longitude: Number(longitude),
          nearestCollegeOrOffice,
          distanceToLandmarkKm: Number(distanceToLandmarkKm),
          securityDeposit: Number(securityDeposit),
          noticePeriodDays: 30,
          curfewTime,
          foodIncluded,
          foodType,
          foodMenu: { breakfast, lunch, snacks, dinner },
          ac,
          wifi,
          attachedWashroom,
          laundry,
          parking,
          powerBackup: true,
          cctv: true,
          housekeeping: true,
          photos: photos.length ? photos : ["https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80"],
          houseRules: rulesText
            .split("\n")
            .map((r) => r.trim())
            .filter(Boolean),
          sharingOptions,
        };

        const res = await fetch("/api/pgs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrors(data.errors || [data.error || "Failed to submit PG"]);
          return;
        }
        onSaved(data.pg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Strictly PGs Only (No Flats / Plots / Full-House)
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900">
            {isEditing ? "Edit PG Listing" : "Add New PG Listing"}
          </h2>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600"
          >
            Cancel
          </button>
        )}
      </div>

      {errors.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
          <p className="flex items-center gap-1.5 font-bold">
            <AlertCircle className="h-4 w-4" /> PG-Only Policy / Form Validation Error:
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5">
            {errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Locked Property Type */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
            Property Type (Locked)
          </label>
          <input
            type="text"
            readOnly
            value="PG (Paying Guest Only)"
            className="w-full cursor-not-allowed rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">PG Category</label>
          <select
            disabled={isEditing}
            value={gender}
            onChange={(e) => setGender(e.target.value as PgGender)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
          >
            <option value="BOYS">Boys PG</option>
            <option value="GIRLS">Girls PG</option>
            <option value="CO_LIVING">Co-Living PG</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
            City (Delhi NCR Only)
          </label>
          <select
            disabled={isEditing}
            value={city}
            onChange={(e) => handleCityChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
          >
            {DELHI_NCR_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">PG Name / Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Harmony Girls PG — Near CCS University Meerut"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
            PG Description (Flat/BHK/Plot/Sale keywords are automatically blocked)
          </label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe bed-sharing options, meals, WiFi, security, and nearby college/office connectivity..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Address & Landmark */}
      {!isEditing && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Locality</label>
            <input
              required
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g. Modipuram / DLF Phase 3"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Pincode</label>
            <input
              required
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Full Address</label>
            <input
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Plot/House number, Street, Landmark, City"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              Nearest College / Office
            </label>
            <input
              required
              value={nearestCollegeOrOffice}
              onChange={(e) => setNearestCollegeOrOffice(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              Distance to Landmark (km)
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              required
              value={distanceToLandmarkKm}
              onChange={(e) => setDistanceToLandmarkKm(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      {/* Sharing Options */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-bold uppercase text-slate-500">
            Bed Sharing Options &amp; Availability
          </p>
          {sharingOptions.length < 4 && (
            <button
              type="button"
              onClick={addSharingRow}
              className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700"
            >
              <Plus className="h-3.5 w-3.5" /> Add Sharing Type
            </button>
          )}
        </div>
        <div className="space-y-2.5">
          {sharingOptions.map((opt, idx) => (
            <div
              key={idx}
              className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-5"
            >
              <select
                value={opt.sharingType}
                onChange={(e) => {
                  const next = [...sharingOptions];
                  next[idx].sharingType = e.target.value as SharingType;
                  setSharingOptions(next);
                }}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold"
              >
                <option value="SINGLE">Single</option>
                <option value="DOUBLE">Double</option>
                <option value="TRIPLE">Triple</option>
                <option value="FOUR_PLUS">4+ Sharing</option>
              </select>
              <div>
                <label className="block text-[10px] text-slate-500">Rent ₹/mo</label>
                <input
                  type="number"
                  min={1500}
                  value={opt.monthlyRent}
                  onChange={(e) => {
                    const next = [...sharingOptions];
                    next[idx].monthlyRent = Number(e.target.value);
                    setSharingOptions(next);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500">Total Beds</label>
                <input
                  type="number"
                  min={1}
                  value={opt.totalBeds}
                  onChange={(e) => {
                    const next = [...sharingOptions];
                    next[idx].totalBeds = Number(e.target.value);
                    setSharingOptions(next);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500">Available Beds</label>
                <input
                  type="number"
                  min={0}
                  max={opt.totalBeds}
                  value={opt.availableBeds}
                  onChange={(e) => {
                    const next = [...sharingOptions];
                    next[idx].availableBeds = Number(e.target.value);
                    setSharingOptions(next);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                />
              </div>
              <div className="flex items-end justify-end">
                {sharingOptions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSharingOptions((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deposit, Curfew & Amenities */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
            Security Deposit (₹)
          </label>
          <input
            type="number"
            min={0}
            value={securityDeposit}
            onChange={(e) => setSecurityDeposit(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Curfew Time</label>
          <select
            value={curfewTime}
            onChange={(e) => setCurfewTime(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="No Curfew">No Curfew</option>
            <option value="10:00 PM">10:00 PM</option>
            <option value="10:30 PM">10:30 PM</option>
            <option value="11:00 PM">11:00 PM</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Food Type</label>
          <select
            value={foodType}
            onChange={(e) => setFoodType(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="Veg">Pure Veg</option>
            <option value="Veg & Non-Veg">Veg &amp; Non-Veg</option>
            <option value="Optional Tiffin">Optional Tiffin</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {[
          { label: "Food Included", val: foodIncluded, set: setFoodIncluded },
          { label: "AC Rooms", val: ac, set: setAc },
          { label: "WiFi", val: wifi, set: setWifi },
          { label: "Attached Washroom", val: attachedWashroom, set: setAttachedWashroom },
          { label: "Laundry", val: laundry, set: setLaundry },
          { label: "Parking", val: parking, set: setParking },
        ].map((item) => (
          <label
            key={item.label}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <input
              type="checkbox"
              checked={item.val}
              onChange={(e) => item.set(e.target.checked)}
              className="accent-brand-500"
            />
            {item.label}
          </label>
        ))}
      </div>

      {!isEditing && (
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
              PG Photos (Upload from device or add image URLs)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-brand-300 bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100">
                <Upload className="h-3.5 w-3.5" />
                {uploadingPhoto ? "Uploading..." : "Upload Photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploadingPhoto}
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    if (!files.length) return;
                    setUploadingPhoto(true);
                    try {
                      for (const file of files) {
                        const fd = new FormData();
                        fd.append("file", file);
                        const res = await fetch("/api/upload", { method: "POST", body: fd });
                        const data = await res.json();
                        if (res.ok && data.url) {
                          setPhotos((prev) => [...prev, data.url]);
                        } else {
                          setErrors((prev) => [...prev, data.error || "Image upload failed"]);
                        }
                      }
                    } finally {
                      setUploadingPhoto(false);
                      e.target.value = "";
                    }
                  }}
                />
              </label>

              <div className="flex flex-1 items-center gap-2">
                <input
                  type="url"
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  placeholder="Or paste https://... image URL"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-brand-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newPhotoUrl.trim()) return;
                    setPhotos((prev) => [...prev, newPhotoUrl.trim()]);
                    setNewPhotoUrl("");
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <ImagePlus className="h-3.5 w-3.5" /> Add URL
                </button>
              </div>
            </div>

            {photos.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2.5">
                {photos.map((url, idx) => (
                  <div
                    key={url + idx}
                    className="relative h-20 w-28 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                  >
                    <img src={url} alt={`PG photo ${idx + 1}`} className="h-full w-full object-cover" />
                    {photos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute right-1 top-1 rounded-full bg-slate-900/75 p-1 text-white hover:bg-rose-600"
                        title="Remove photo"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              House Rules (one per line)
            </label>
            <textarea
              rows={2}
              value={rulesText}
              onChange={(e) => setRulesText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>
      )}

      {/* Mandatory PG-Only Confirmation */}
      <label className="flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50 p-3.5 text-xs text-brand-900">
        <input
          type="checkbox"
          required
          checked={pgOnlyConfirmed}
          onChange={(e) => setPgOnlyConfirmed(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-brand-600"
        />
        <span>
          <strong>PG-Only Declaration:</strong> I confirm this property is strictly a Paying Guest
          (PG) accommodation rented bed-wise, and NOT a flat, plot, sale, or full-house rental. I
          understand the listing goes live only after Admin verification.
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-brand-500 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-600 disabled:opacity-50"
      >
        {submitting
          ? "Validating & Saving..."
          : isEditing
          ? "Save PG Updates"
          : "Submit PG for Admin Verification"}
      </button>
    </form>
  );
}

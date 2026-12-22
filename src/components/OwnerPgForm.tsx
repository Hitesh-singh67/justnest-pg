"use client";

import React, { useRef, useState } from "react";
import { AlertCircle, ImagePlus, Plus, ShieldCheck, Trash2, Upload } from "lucide-react";
import { INDIAN_CITY_METADATA, POPULAR_INDIAN_CITIES } from "@/lib/geo";
import { validatePgOnlyContent } from "@/lib/pg-validator";
import type { PgGender, PgListingDTO, PropertyType, SharingType } from "@/lib/types";

interface SharingDraft {
  sharingType: SharingType;
  monthlyRent: number;
  totalBeds: number;
  availableBeds: number;
  acAvailable: boolean;
  attachedWashroom: boolean;
}

const DEFAULT_PHOTO =
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80";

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
  const [propertyType, setPropertyType] = useState<PropertyType>(editingPg?.propertyType || "PG");
  const [title, setTitle] = useState(editingPg?.title || "");
  const [description, setDescription] = useState(editingPg?.description || "");
  const [gender, setGender] = useState<PgGender>(editingPg?.gender || "CO_LIVING");
  const initialInList = editingPg?.city
    ? POPULAR_INDIAN_CITIES.some((c) => c === editingPg.city)
    : true;
  const [cityChoice, setCityChoice] = useState(
    initialInList ? editingPg?.city || "Bengaluru" : "__CUSTOM__"
  );
  const [customCity, setCustomCity] = useState(initialInList ? "" : editingPg?.city || "");
  const activeCity = cityChoice === "__CUSTOM__" ? customCity.trim() : cityChoice;

  const initialMeta = INDIAN_CITY_METADATA[editingPg?.city || "Bengaluru"];
  const [locality, setLocality] = useState(editingPg?.locality || "");
  const [address, setAddress] = useState(editingPg?.address || "");
  const [pincode, setPincode] = useState(editingPg?.pincode || initialMeta.defaultPincode);
  const [latitude, setLatitude] = useState(editingPg?.latitude || initialMeta.lat);
  const [longitude, setLongitude] = useState(editingPg?.longitude || initialMeta.lng);
  const [nearestCollegeOrOffice, setNearestCollegeOrOffice] = useState(
    editingPg?.nearestCollegeOrOffice || initialMeta.defaultLandmark
  );
  const [distanceToLandmarkKm, setDistanceToLandmarkKm] = useState(
    editingPg?.distanceToLandmarkKm || 0.8
  );
  const [securityDeposit, setSecurityDeposit] = useState(editingPg?.securityDeposit || 15000);
  const [curfewTime, setCurfewTime] = useState(editingPg?.curfewTime || "No Curfew");
  const [foodIncluded, setFoodIncluded] = useState(editingPg?.foodIncluded ?? false);
  const [foodType, setFoodType] = useState(editingPg?.foodType || "Veg & Non-Veg");
  const [breakfast, setBreakfast] = useState(editingPg?.foodMenu.breakfast || "Paratha / Poha + Tea / Modular Kitchen");
  const [lunch, setLunch] = useState(editingPg?.foodMenu.lunch || "Home-style Thali / Full Dining");
  const [snacks, setSnacks] = useState(editingPg?.foodMenu.snacks || "Evening Tea / Balcony Sit-out");
  const [dinner, setDinner] = useState(editingPg?.foodMenu.dinner || "Dinner / Self-cooking Equipped");
  const [ac, setAc] = useState(editingPg?.ac ?? true);
  const [wifi, setWifi] = useState(editingPg?.wifi ?? true);
  const [attachedWashroom, setAttachedWashroom] = useState(editingPg?.attachedWashroom ?? true);
  const [laundry, setLaundry] = useState(editingPg?.laundry ?? true);
  const [parking, setParking] = useState(editingPg?.parking ?? true);
  const [photos, setPhotos] = useState<string[]>(
    editingPg?.photos?.length ? editingPg.photos : [DEFAULT_PHOTO]
  );
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [rulesText, setRulesText] = useState(
    editingPg?.houseRules.join("\n") ||
      "Verified ID proof at move-in\nDirect owner lease — zero brokerage\n30 days prior notice before vacating"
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
        monthlyRent: 9500,
        totalBeds: 12,
        availableBeds: 4,
        acAvailable: true,
        attachedWashroom: true,
      },
    ]
  );
  const [pgOnlyConfirmed, setPgOnlyConfirmed] = useState(true);
  const formRef = useRef<HTMLFormElement | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  function showErrors(list: string[]) {
    setErrors(list);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handlePropertyTypeChange(nextType: PropertyType) {
    setPropertyType(nextType);
    if (isEditing) return;
    if (nextType === "APARTMENT") {
      setGender("FAMILY");
      setFoodIncluded(false);
      setCurfewTime("No Curfew");
      setSharingOptions([
        {
          sharingType: "TWO_BHK",
          monthlyRent: 32000,
          totalBeds: 1,
          availableBeds: 1,
          acAvailable: true,
          attachedWashroom: true,
        },
      ]);
    } else if (nextType === "INDEPENDENT_HOUSE") {
      setGender("FAMILY");
      setFoodIncluded(false);
      setCurfewTime("No Curfew");
      setSharingOptions([
        {
          sharingType: "THREE_BHK",
          monthlyRent: 48000,
          totalBeds: 1,
          availableBeds: 1,
          acAvailable: true,
          attachedWashroom: true,
        },
      ]);
    } else {
      setGender("CO_LIVING");
      setFoodIncluded(true);
      setSharingOptions([
        {
          sharingType: "DOUBLE",
          monthlyRent: 9500,
          totalBeds: 12,
          availableBeds: 4,
          acAvailable: true,
          attachedWashroom: true,
        },
      ]);
    }
  }

  function handleCityChange(nextChoice: string) {
    setCityChoice(nextChoice);
    const def = INDIAN_CITY_METADATA[nextChoice];
    if (def && !isEditing) {
      setLatitude(def.lat);
      setLongitude(def.lng);
      setNearestCollegeOrOffice(def.defaultLandmark);
      setPincode(def.defaultPincode);
    }
  }

  function addSharingRow() {
    const used = new Set(sharingOptions.map((s) => s.sharingType));
    const available: SharingType[] =
      propertyType === "PG"
        ? ["SINGLE", "DOUBLE", "TRIPLE", "FOUR_PLUS", "STUDIO"]
        : ["STUDIO", "ONE_BHK", "TWO_BHK", "THREE_BHK", "SINGLE"];
    const nextType = available.find((t) => !used.has(t));
    if (!nextType) return;
    setSharingOptions((prev) => [
      ...prev,
      {
        sharingType: nextType,
        monthlyRent: propertyType === "PG" ? 8500 : 28000,
        totalBeds: propertyType === "PG" ? 8 : 1,
        availableBeds: 1,
        acAvailable: ac,
        attachedWashroom,
      },
    ]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors([]);

    const preErrors: string[] = [];
    if (!activeCity || activeCity.length < 2) {
      preErrors.push("Please enter or select a valid Indian city.");
    }
    if (title.trim().length < 6) {
      preErrors.push("Property Title must be at least 6 characters.");
    }
    if (description.trim().length < 20) {
      preErrors.push("Description must be at least 20 characters.");
    }
    if (!isEditing) {
      if (locality.trim().length < 2) preErrors.push("Locality must be at least 2 characters.");
      if (address.trim().length < 8) preErrors.push("Full Address must be at least 8 characters.");
      if (!/^\d{6}$/.test(pincode.trim())) preErrors.push("Pincode must be a valid 6-digit Indian pincode.");
    }

    const check = validatePgOnlyContent({
      propertyType,
      pgOnlyConfirmed,
      title,
      description,
      sharingOptions,
    });
    if (!check.valid) {
      preErrors.push(...check.errors);
    }

    if (preErrors.length > 0) {
      showErrors(preErrors);
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && editingPg) {
        const res = await fetch(`/api/pgs/${editingPg.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            propertyType,
            title: title.trim(),
            description: description.trim(),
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
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showErrors(data.errors || [data.error || "Failed to update listing"]);
          return;
        }
        onSaved(data.pg);
      } else {
        const rulesList = rulesText
          .split("\n")
          .map((r) => r.trim())
          .filter(Boolean);
        const payload = {
          propertyType,
          pgOnlyConfirmed,
          title: title.trim(),
          description: description.trim(),
          gender,
          city: activeCity,
          locality: locality.trim(),
          address: address.trim(),
          pincode: pincode.trim(),
          latitude: Number(latitude),
          longitude: Number(longitude),
          nearestCollegeOrOffice: nearestCollegeOrOffice.trim() || `${activeCity} City Center`,
          distanceToLandmarkKm: Number(distanceToLandmarkKm) || 1,
          securityDeposit: Number(securityDeposit) || 0,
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
          photos: photos.length ? photos : [DEFAULT_PHOTO],
          houseRules: rulesList.length ? rulesList : ["Direct owner rental — verified ID required"],
          sharingOptions,
        };

        const res = await fetch("/api/pgs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showErrors(data.errors || [data.error || `Failed to submit property (HTTP ${res.status})`]);
          return;
        }
        onSaved(data.pg);
      }
    } catch (err) {
      showErrors([err instanceof Error ? err.message : "Network error submitting property. Please try again."]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Pan-India Residential Rentals (PGs, Apartments &amp; Independent Houses)
          </span>
          <h2 className="mt-1.5 text-xl font-extrabold text-slate-900">
            {isEditing ? "Edit Property Listing" : "List a Property on JustNest"}
          </h2>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-bold text-slate-600"
          >
            Cancel
          </button>
        )}
      </div>

      {errors.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
          <p className="flex items-center gap-1.5 font-bold">
            <AlertCircle className="h-4 w-4" /> Validation Error:
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5">
            {errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Property Type, Tenant Preference & Pan-India City */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
            Property Category
          </label>
          <select
            disabled={isEditing}
            value={propertyType}
            onChange={(e) => handlePropertyTypeChange(e.target.value as PropertyType)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold text-slate-900"
          >
            <option value="PG">PG / Co-Living</option>
            <option value="APARTMENT">Apartment / Flat</option>
            <option value="INDEPENDENT_HOUSE">Independent House / Villa</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
            Preferred Residents
          </label>
          <select
            disabled={isEditing}
            value={gender}
            onChange={(e) => setGender(e.target.value as PgGender)}
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm font-semibold"
          >
            <option value="BOYS">Boys / Men</option>
            <option value="GIRLS">Girls / Women</option>
            <option value="CO_LIVING">Co-Living</option>
            <option value="FAMILY">Family &amp; Working Pros</option>
            <option value="ALL">Anyone Welcome</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
            City (Anywhere in India)
          </label>
          <select
            disabled={isEditing}
            value={cityChoice}
            onChange={(e) => handleCityChange(e.target.value)}
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm font-semibold"
          >
            {POPULAR_INDIAN_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="__CUSTOM__">Other Indian City...</option>
          </select>
          {cityChoice === "__CUSTOM__" && !isEditing && (
            <input
              type="text"
              required
              value={customCity}
              onChange={(e) => setCustomCity(e.target.value)}
              placeholder="Enter city name (e.g. Kochi, Surat)"
              className="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2 text-xs outline-none focus:border-brand-500"
            />
          )}
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
            Property Name / Title
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              propertyType === "APARTMENT"
                ? "e.g. Aurelia Sunlit 2 BHK Apartment — Indiranagar"
                : propertyType === "INDEPENDENT_HOUSE"
                ? "e.g. Courtyard 3 BHK Independent Villa — Jubilee Hills"
                : "e.g. Atelier Co-Living PG — Koregaon Park"
            }
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
            Description (Residential rentals only — plots &amp; buy/sell ads are blocked)
          </label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe bedrooms/BHK layout, furnishing, balconies, WiFi, meals, parking & metro/office access..."
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Address & Landmark */}
      {!isEditing && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Locality / Area</label>
            <input
              required
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g. Indiranagar / Bandra West / DLF Phase 5"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Pincode</label>
            <input
              required
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Full Address</label>
            <input
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House/Flat no., Street, Colony, City"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              Nearest Tech Park / College / Metro
            </label>
            <input
              required
              value={nearestCollegeOrOffice}
              onChange={(e) => setNearestCollegeOrOffice(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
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
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      {/* Room / BHK Options */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-bold uppercase text-slate-500">
            {propertyType === "PG"
              ? "Bed Sharing Options & Availability"
              : "Unit / BHK Configurations & Availability"}
          </p>
          {sharingOptions.length < 5 && (
            <button
              type="button"
              onClick={addSharingRow}
              className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700"
            >
              <Plus className="h-3.5 w-3.5" /> Add Option
            </button>
          )}
        </div>
        <div className="space-y-2.5">
          {sharingOptions.map((opt, idx) => (
            <div
              key={idx}
              className="grid grid-cols-2 gap-2 rounded-xl border border-stone-200 bg-stone-50 p-3 sm:grid-cols-5"
            >
              <select
                value={opt.sharingType}
                onChange={(e) => {
                  const next = [...sharingOptions];
                  next[idx].sharingType = e.target.value as SharingType;
                  setSharingOptions(next);
                }}
                className="rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs font-bold"
              >
                <option value="SINGLE">Single Room</option>
                <option value="DOUBLE">Double Sharing</option>
                <option value="TRIPLE">Triple Sharing</option>
                <option value="FOUR_PLUS">4+ Sharing</option>
                <option value="STUDIO">Studio Suite</option>
                <option value="ONE_BHK">1 BHK</option>
                <option value="TWO_BHK">2 BHK</option>
                <option value="THREE_BHK">3 BHK+</option>
              </select>
              <div>
                <label className="block text-[10px] text-slate-500">Monthly Rent ₹</label>
                <input
                  type="number"
                  min={1500}
                  value={opt.monthlyRent}
                  onChange={(e) => {
                    const next = [...sharingOptions];
                    next[idx].monthlyRent = Number(e.target.value);
                    setSharingOptions(next);
                  }}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500">
                  {propertyType === "PG" ? "Total Beds" : "Total Units"}
                </label>
                <input
                  type="number"
                  min={1}
                  value={opt.totalBeds}
                  onChange={(e) => {
                    const next = [...sharingOptions];
                    next[idx].totalBeds = Number(e.target.value);
                    setSharingOptions(next);
                  }}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500">
                  {propertyType === "PG" ? "Available Beds" : "Ready Units"}
                </label>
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
                  className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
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

      {/* Deposit, Access & Amenities */}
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
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Gate / Curfew Policy</label>
          <select
            value={curfewTime}
            onChange={(e) => setCurfewTime(e.target.value)}
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
          >
            <option value="No Curfew">No Curfew (24x7 Access)</option>
            <option value="10:00 PM">10:00 PM</option>
            <option value="10:30 PM">10:30 PM</option>
            <option value="11:00 PM">11:00 PM</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Meals / Kitchen</label>
          <select
            value={foodType}
            onChange={(e) => setFoodType(e.target.value)}
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
          >
            <option value="Veg">Pure Veg Meals</option>
            <option value="Veg & Non-Veg">Veg &amp; Non-Veg</option>
            <option value="Self Cooking">Self Cooking / Private Kitchen</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {[
          { label: "Meals Included", val: foodIncluded, set: setFoodIncluded },
          { label: "Air Conditioning (AC)", val: ac, set: setAc },
          { label: "WiFi", val: wifi, set: setWifi },
          { label: "Attached Washroom", val: attachedWashroom, set: setAttachedWashroom },
          { label: "Laundry", val: laundry, set: setLaundry },
          { label: "Parking", val: parking, set: setParking },
        ].map((item) => (
          <label
            key={item.label}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold text-slate-700"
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
              Property Photos (Upload from device or add image URLs)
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
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs outline-none focus:border-brand-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newPhotoUrl.trim()) return;
                    setPhotos((prev) => [...prev, newPhotoUrl.trim()]);
                    setNewPhotoUrl("");
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-stone-50"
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
                    className="relative h-20 w-28 overflow-hidden rounded-xl border border-stone-200 bg-stone-100"
                  >
                    <img src={url} alt={`Property photo ${idx + 1}`} className="h-full w-full object-cover" />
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
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
          </div>
        </div>
      )}

      {/* Mandatory Residential Rental Declaration */}
      <label className="flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50 p-3.5 text-xs text-brand-900">
        <input
          type="checkbox"
          required
          checked={pgOnlyConfirmed}
          onChange={(e) => setPgOnlyConfirmed(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-brand-600"
        />
        <span>
          <strong>Residential Rental Declaration:</strong> I confirm this property is a real
          residential rental (PG, Apartment, or Independent House) and NOT a plot, commercial space,
          or property-for-sale ad. Listings remain on hold until verified via our database review.
        </span>
      </label>

      {errors.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
          <p className="flex items-center gap-1.5 font-bold">
            <AlertCircle className="h-4 w-4" /> Please fix the following before submitting:
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5">
            {errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-[#261b15] py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-600 disabled:opacity-50"
      >
        {submitting
          ? "Validating & Saving..."
          : isEditing
          ? "Save Property Updates"
          : "Submit Property for Verification"}
      </button>
    </form>
  );
}

"use client";

import React, { useState } from "react";
import { CalendarCheck, CheckCircle2, X } from "lucide-react";
import type { PgListingDTO, SharingType } from "@/lib/types";
import { useApp } from "./AppProvider";

const SLOTS = [
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "02:00 PM - 03:00 PM",
  "04:00 PM - 05:00 PM",
  "06:00 PM - 07:00 PM",
];

export function BookVisitModal({
  pg,
  defaultSharingType,
  open,
  onClose,
}: {
  pg: PgListingDTO;
  defaultSharingType?: SharingType;
  open: boolean;
  onClose: () => void;
}) {
  const { user, openLoginModal, showToast } = useApp();
  const [sharingType, setSharingType] = useState<SharingType>(
    defaultSharingType || pg.sharingOptions[0]?.sharingType || "DOUBLE"
  );
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date(Date.now() + 86400000);
    return d.toISOString().split("T")[0];
  });
  const [preferredSlot, setPreferredSlot] = useState(SLOTS[1]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      onClose();
      openLoginModal("TENANT", "Login with Phone OTP to book a PG visit.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pgId: pg.id,
          sharingType,
          preferredDate,
          preferredSlot,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not schedule visit");
        return;
      }
      setDone(true);
      showToast("PG visit request sent to owner!");
    } catch {
      setError("Network error booking visit.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a120d]/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#e6dac9] bg-[#fffdf9] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e6dac9]/20 bg-gradient-to-r from-[#1e1510] via-[#3a281d] to-brand-600 px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-[#f3c89b]" />
            <div>
              <h3 className="font-editorial text-lg font-bold">Schedule a Property Visit</h3>
              <p className="text-xs text-[#e6d5c3] line-clamp-1">{pg.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDone(false);
              onClose();
            }}
            className="rounded-full p-1 hover:bg-white/15"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {done ? (
            <div className="py-4 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
              <h4 className="mt-3 text-lg font-bold text-slate-900">Visit Request Sent!</h4>
              <p className="mt-1 text-sm text-slate-600">
                {pg.ownerName} has received your request for <strong>{preferredDate}</strong> (
                {preferredSlot}). You can also view the owner&apos;s verified contact number on
                this page.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDone(false);
                  onClose();
                }}
                className="mt-5 w-full rounded-xl bg-brand-500 py-2.5 text-sm font-bold text-white"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                  Preferred Room / Unit Option
                </label>
                <select
                  value={sharingType}
                  onChange={(e) => setSharingType(e.target.value as SharingType)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
                >
                  {pg.sharingOptions.map((opt) => (
                    <option key={opt.id} value={opt.sharingType}>
                      {opt.sharingType.replace("_", " ")} — ₹{opt.monthlyRent.toLocaleString("en-IN")}/mo ({opt.availableBeds} available)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Visit Date
                  </label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Time Slot
                  </label>
                  <select
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
                  >
                    {SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                  Note for PG Owner (Optional)
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Move-in date, college/office name, dietary preference..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-brand-500 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-50"
              >
                {loading ? "Booking Visit..." : "Confirm Visit Request"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

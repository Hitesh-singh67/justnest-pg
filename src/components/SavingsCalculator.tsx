"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, CheckCircle2, Sparkles } from "lucide-react";

export function SavingsCalculator() {
  const [monthlyRent, setMonthlyRent] = useState(25000);
  const [stayMonths, setStayMonths] = useState(11);

  // Typical traditional Indian broker charges 1 month rent + ~₹3,500 agreement/renewal fees
  const traditionalBrokerFee = monthlyRent + (stayMonths >= 11 ? 3500 : 1500);

  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-xl shadow-indigo-950/5">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Interactive Sliders */}
          <div className="p-6 sm:p-8 lg:col-span-7">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-600">
              <Calculator className="h-3.5 w-3.5" /> Interactive Zero-Brokerage Estimator
            </p>
            <h2 className="mt-1.5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Calculate What You Save With Direct Owners
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Most brokers across Bengaluru, Mumbai &amp; NCR charge 1 full month&apos;s rent plus
              agreement fees. JustNest connects you directly at ₹0.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">Estimated Monthly Rent</span>
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-sm font-black text-brand-700">
                    ₹{monthlyRent.toLocaleString("en-IN")}/mo
                  </span>
                </div>
                <input
                  type="range"
                  min={6000}
                  max={100000}
                  step={1000}
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(Number(e.target.value))}
                  aria-label="Estimated monthly rent slider"
                  className="w-full accent-brand-600"
                />
                <div className="mt-1 flex justify-between text-[10px] font-medium text-slate-400">
                  <span>₹6,000 (PG Bed)</span>
                  <span>₹35,000 (1-2 BHK)</span>
                  <span>₹1,00,000 (Villa)</span>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold text-slate-700">Planned Stay Tenure</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { m: 6, label: "6 Months" },
                    { m: 11, label: "11 Months (Standard)" },
                    { m: 24, label: "24 Months" },
                  ].map((opt) => (
                    <button
                      key={opt.m}
                      type="button"
                      onClick={() => setStayMonths(opt.m)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        stayMonths === opt.m
                          ? "border-indigo-950 bg-indigo-950 text-white shadow-xs"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-indigo-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Savings Result */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-brand-700 p-6 text-white sm:p-8 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/20 px-3 py-1 text-[11px] font-bold text-amber-300 ring-1 ring-amber-300/35">
                <Sparkles className="h-3.5 w-3.5" /> Instant Move-In Savings
              </span>
              <p className="mt-4 text-xs text-indigo-200">You keep in your pocket:</p>
              <p className="mt-1 text-4xl font-black tracking-tight text-amber-300 sm:text-5xl">
                ₹{traditionalBrokerFee.toLocaleString("en-IN")}
              </p>

              <div className="mt-5 space-y-2 rounded-2xl bg-black/25 p-4 text-xs">
                <div className="flex items-center justify-between text-indigo-100">
                  <span>Traditional Broker (1 mo rent + fees)</span>
                  <span className="font-bold line-through opacity-75">
                    ₹{traditionalBrokerFee.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-emerald-300">
                  <span className="flex items-center gap-1 font-bold">
                    <CheckCircle2 className="h-3.5 w-3.5" /> JustNest Direct Owner Fee
                  </span>
                  <span className="text-sm font-black">₹0</span>
                </div>
              </div>
            </div>

            <Link
              href={`/search?maxRent=${monthlyRent}`}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-300 py-3 text-xs font-extrabold text-slate-950 shadow-lg transition hover:bg-amber-200"
            >
              Browse Verified Stays Under ₹{monthlyRent.toLocaleString("en-IN")}{" "}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

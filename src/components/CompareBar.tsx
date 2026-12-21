"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, GitCompareArrows, Trash2 } from "lucide-react";
import { useApp } from "./AppProvider";

export function CompareBar() {
  const { compareIds, clearCompare } = useApp();
  if (compareIds.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 flex w-[94%] max-w-xl -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-amber-300/40 bg-[#0f172a]/95 px-4 py-3 text-white shadow-2xl backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-300 text-slate-950 shadow-sm">
          <GitCompareArrows className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-bold">{compareIds.length} of 3 residences selected</p>
          <p className="text-[11px] text-indigo-200">Compare rent, deposit, meals &amp; commute</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={clearCompare}
          className="rounded-xl p-2 text-indigo-200 hover:bg-white/10 hover:text-white"
          title="Clear compare selection"
        >
          <Trash2 className="h-4 w-4" />
        </button>
        <Link
          href={`/compare?ids=${compareIds.join(",")}`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow transition hover:brightness-105"
        >
          Compare Now <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

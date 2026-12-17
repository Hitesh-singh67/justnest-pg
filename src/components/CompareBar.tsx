"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, GitCompareArrows, Trash2 } from "lucide-react";
import { useApp } from "./AppProvider";

export function CompareBar() {
  const { compareIds, clearCompare } = useApp();
  if (compareIds.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 flex w-[94%] max-w-xl -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-slate-900 px-4 py-3 text-white shadow-2xl">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
          <GitCompareArrows className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold">{compareIds.length} of 3 PGs selected</p>
          <p className="text-[11px] text-slate-300">Compare rent, food, curfew &amp; distance</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={clearCompare}
          className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
          title="Clear compare selection"
        >
          <Trash2 className="h-4 w-4" />
        </button>
        <Link
          href={`/compare?ids=${compareIds.join(",")}`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-coral-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-coral-600"
        >
          Compare Now <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

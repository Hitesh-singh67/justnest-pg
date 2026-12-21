"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GitCompareArrows,
  Heart,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useApp } from "./AppProvider";
import { JustNestLogo } from "./JustNestLogo";

export function Navbar() {
  const pathname = usePathname();
  const { user, shortlistIds, compareIds, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/search", label: "Explore Homes" },
    { href: "/compare", label: `Compare${compareIds.length ? ` (${compareIds.length})` : ""}`, icon: GitCompareArrows },
    { href: "/shortlist", label: `Shortlist${shortlistIds.length ? ` (${shortlistIds.length})` : ""}`, icon: Heart },
    { href: "/owner", label: "List Property" },
    { href: "/admin", label: "Admin", icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/85 backdrop-blur-xl">
      {/* Slim Luxury Brand Ribbon */}
      <div className="hidden border-b border-emerald-950/10 bg-[#061c1a] px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-teal-100 sm:block">
        <span className="text-[#e8b86d]">✦</span> Direct-Owner Residences Across India •{" "}
        <strong className="font-bold text-white">PGs, Apartments &amp; Independent Houses</strong> •
        Zero Brokerage &amp; Field Verified
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Luxury JustNest Brand */}
        <Link href="/" className="group flex items-center gap-3">
          <JustNestLogo className="h-10 w-10 shadow-md transition-transform duration-200 group-hover:scale-105" />
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tight text-[#061c1a]">
                Just<span className="text-brand-500">Nest</span>
              </span>
              <span className="rounded-full bg-gradient-to-r from-[#082220] to-[#0d4d46] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#e8b86d] shadow-xs">
                Pan-India
              </span>
            </div>
            <span className="hidden text-[10px] font-medium tracking-wide text-slate-500 sm:block">
              PGs • Apartments • Independent Houses
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 rounded-2xl border border-stone-200/70 bg-stone-100/70 p-1 md:flex">
          {navLinks.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  active
                    ? "bg-white text-[#061c1a] shadow-sm ring-1 ring-stone-200/80"
                    : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
                }`}
              >
                {item.icon && <item.icon className={`h-3.5 w-3.5 ${active ? "text-brand-600" : ""}`} />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth CTA */}
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-stone-50/90 px-3 py-1.5 shadow-xs">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-white">
                  <User className="h-3.5 w-3.5" />
                </div>
                <div className="text-left leading-tight">
                  <p className="text-xs font-bold text-slate-900">{user.name}</p>
                  <p className="text-[10px] font-semibold text-brand-600">{user.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-xl border border-stone-200 p-2 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#061c1a] via-[#0a3c37] to-[#0d625a] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:shadow-lg hover:brightness-110"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#e8b86d]" /> Sign In / Join
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-xl p-2 text-slate-700 hover:bg-stone-100 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-brand-50 hover:text-brand-700"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-stone-100 pt-3">
              {user ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{user.name}</p>
                    <p className="text-xs text-brand-600">
                      {user.phone || user.email} • {user.role}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full rounded-xl bg-[#061c1a] py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign In / Sign Up
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GitCompareArrows,
  Heart,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useApp } from "./AppProvider";
import { JustNestLogo } from "./JustNestLogo";
import { QuickCommandModal } from "./QuickCommandModal";

export function Navbar() {
  const pathname = usePathname();
  const { user, shortlistIds, compareIds, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navLinks = [
    { href: "/search", label: "Explore Homes" },
    { href: "/compare", label: `Compare${compareIds.length ? ` (${compareIds.length})` : ""}`, icon: GitCompareArrows },
    { href: "/shortlist", label: `Shortlist${shortlistIds.length ? ` (${shortlistIds.length})` : ""}`, icon: Heart },
    { href: "/owner", label: "List Property" },
    { href: "/admin", label: "Admin", icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#e6dac9] bg-[#fffdf9]/90 backdrop-blur-xl">
      {/* Slim Warm Espresso Ribbon */}
      <div className="hidden border-b border-[#3a281d] bg-gradient-to-r from-[#1e1510] via-[#2f2018] to-[#1e1510] px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-[#ead8c3] sm:block">
        <span className="text-[#f3c89b]">✦</span> Signature Hospitality Residences Across India •{" "}
        <strong className="font-bold text-white">PGs, Apartments &amp; Independent Houses</strong> •
        Zero Brokerage &amp; Field Verified
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-3">
          <JustNestLogo className="h-10 w-10 shadow-md transition-transform duration-200 group-hover:scale-105" />
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-editorial text-xl font-bold tracking-tight text-[#261b15]">
                Just<span className="text-[#b4692e]">Nest</span>
              </span>
              <span className="rounded-full bg-gradient-to-r from-[#261b15] to-[#5e3d28] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#f3c89b] shadow-xs">
                Pan-India
              </span>
            </div>
            <span className="hidden text-[10px] font-medium tracking-wide text-[#786557] sm:block">
              PGs • Apartments • Independent Houses
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 rounded-2xl border border-[#e6dac9] bg-[#f6efe4]/75 p-1 md:flex">
          {navLinks.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  active
                    ? "bg-[#fffdf9] text-[#9a5420] shadow-sm ring-1 ring-[#e6dac9]"
                    : "text-[#5c4b40] hover:bg-[#fffdf9]/80 hover:text-[#201814]"
                }`}
              >
                {item.icon && <item.icon className={`h-3.5 w-3.5 ${active ? "text-[#b4692e]" : ""}`} />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Quick Command + Auth CTA */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#e6dac9] bg-[#fffdf9] px-3 py-2 text-xs font-semibold text-[#6b594d] shadow-xs transition hover:border-[#b4692e] hover:text-[#9a5420]"
            title="Quick Jump Search (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5 text-[#b4692e]" />
            <span className="hidden lg:inline">Quick Jump</span>
            <kbd className="rounded bg-[#f6efe4] px-1.5 py-0.5 text-[10px] font-bold text-[#9a5420]">
              Ctrl K
            </kbd>
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-2xl border border-[#e6dac9] bg-[#fbf5ee] px-3 py-1.5 shadow-xs">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#b4692e] text-white">
                  <User className="h-3.5 w-3.5" />
                </div>
                <div className="text-left leading-tight">
                  <p className="text-xs font-bold text-[#201814]">{user.name}</p>
                  <p className="text-[10px] font-semibold text-[#b4692e]">{user.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-xl border border-[#e6dac9] p-2 text-[#6b594d] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#261b15] via-[#3a281d] to-[#b4692e] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:shadow-lg hover:brightness-110"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#f3c89b]" /> Sign In / Join
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-xl p-2 text-[#3d2f27] hover:bg-[#f6efe4] md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e6dac9] bg-[#fffdf9] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#3d2f27] hover:bg-[#fbf5ee] hover:text-[#9a5420]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-[#efe6d8] pt-3">
              {user ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#201814]">{user.name}</p>
                    <p className="text-xs text-[#b4692e]">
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
                  className="block w-full rounded-xl bg-[#261b15] py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign In / Sign Up
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
      <QuickCommandModal open={commandOpen} onClose={() => setCommandOpen(false)} />
    </header>
  );
}

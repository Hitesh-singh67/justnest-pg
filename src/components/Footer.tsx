import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { JustNestLogo } from "./JustNestLogo";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-[#0b2725] text-stone-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 text-white">
            <JustNestLogo className="h-8 w-8" />
            <span className="text-xl font-black tracking-tight">JustNest</span>
            <span className="rounded-full bg-teal-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-teal-300 ring-1 ring-teal-400/30">
              100% PGs Only
            </span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-300/85">
            Delhi NCR&apos;s curated Paying Guest discovery network. Verified Boys, Girls, and
            Co-Living PG accommodations near universities, metro stations, and corporate hubs —
            zero flats, zero plots, zero brokerage.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-teal-300">
            <ShieldCheck className="h-4 w-4" /> Every nest goes live only after Admin PG-only verification.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Delhi NCR PG Cities</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/search?city=Delhi" className="hover:text-white">
                PGs in Delhi (North Campus / Hauz Khas)
              </Link>
            </li>
            <li>
              <Link href="/search?city=Gurugram" className="hover:text-white">
                PGs in Gurugram (Cyber City / Sec 45)
              </Link>
            </li>
            <li>
              <Link href="/search?city=Noida" className="hover:text-white">
                PGs in Noida &amp; Greater Noida
              </Link>
            </li>
            <li>
              <Link href="/search?city=Ghaziabad" className="hover:text-white">
                PGs in Ghaziabad &amp; Faridabad
              </Link>
            </li>
            <li>
              <Link href="/search?city=Meerut" className="hover:text-white">
                PGs in Meerut (MIET / CCSU / Subharti)
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">JustNest Platform</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/compare" className="hover:text-white">
                Compare up to 3 PGs
              </Link>
            </li>
            <li>
              <Link href="/shortlist" className="hover:text-white">
                My Shortlist &amp; Visits
              </Link>
            </li>
            <li>
              <Link href="/owner" className="hover:text-white">
                PG Owner Dashboard
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-white">
                Admin Verification Panel
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-teal-900/60 py-4 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} JustNest. All rights reserved. Dedicated PG Platform for Delhi NCR.
      </div>
    </footer>
  );
}

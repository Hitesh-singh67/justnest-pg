import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { JustNestLogo } from "./JustNestLogo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-indigo-100 bg-gradient-to-b from-[#0f172a] to-[#080d1a] text-slate-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 text-white">
            <JustNestLogo className="h-9 w-9" />
            <span className="text-2xl font-black tracking-tight">JustNest</span>
            <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300 ring-1 ring-amber-400/30">
              Pan-India Stays
            </span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300/80">
            India&apos;s curated residential platform for field-verified PGs, Co-Living suites,
            designer Apartments, and Independent Houses. Connect directly with verified property
            owners with transparent terms and zero brokerage.
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-200">
            <ShieldCheck className="h-4 w-4 text-amber-400" /> Every property goes live only after
            Admin authenticity &amp; ownership verification.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-white">Explore By City &amp; Type</h4>
          <ul className="mt-3.5 space-y-2 text-sm">
            <li>
              <Link href="/search?city=Bengaluru" className="transition hover:text-white">
                Homes &amp; PGs in Bengaluru
              </Link>
            </li>
            <li>
              <Link href="/search?city=Mumbai" className="transition hover:text-white">
                Villas &amp; Flats in Mumbai
              </Link>
            </li>
            <li>
              <Link href="/search?city=Delhi" className="transition hover:text-white">
                Delhi, Gurugram &amp; Noida
              </Link>
            </li>
            <li>
              <Link href="/search?city=Pune" className="transition hover:text-white">
                Co-Living &amp; Homes in Pune
              </Link>
            </li>
            <li>
              <Link href="/search?city=Hyderabad" className="transition hover:text-white">
                Hyderabad, Jaipur &amp; Meerut
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-white">JustNest Platform</h4>
          <ul className="mt-3.5 space-y-2 text-sm">
            <li>
              <Link href="/search?propertyType=PG" className="transition hover:text-white">
                PGs &amp; Co-Living Suites
              </Link>
            </li>
            <li>
              <Link href="/search?propertyType=APARTMENT" className="transition hover:text-white">
                Furnished Apartments &amp; Flats
              </Link>
            </li>
            <li>
              <Link href="/search?propertyType=INDEPENDENT_HOUSE" className="transition hover:text-white">
                Independent Houses &amp; Villas
              </Link>
            </li>
            <li>
              <Link href="/compare" className="transition hover:text-white">
                Compare Up to 3 Properties
              </Link>
            </li>
            <li>
              <Link href="/owner" className="transition hover:text-white">
                Owner Dashboard &amp; Listing
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-indigo-900/50 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} JustNest Residences India. PGs, Apartments &amp; Independent Houses — Zero Brokerage.
      </div>
    </footer>
  );
}

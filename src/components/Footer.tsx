import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { JustNestLogo } from "./JustNestLogo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e6dac9] bg-gradient-to-b from-[#1e1510] to-[#130d0a] text-[#d6c3ac]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 text-white">
            <JustNestLogo className="h-9 w-9" />
            <span className="font-editorial text-2xl font-bold tracking-tight">JustNest</span>
            <span className="rounded-full bg-[#f3c89b]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f3c89b] ring-1 ring-[#f3c89b]/30">
              Pan-India Stays
            </span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#d6c3ac]/85">
            India&apos;s curated residential platform for field-verified PGs, Co-Living suites,
            designer Apartments, and Independent Houses. Connect directly with verified property
            owners with transparent terms and zero brokerage.
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#ead8c3]">
            <ShieldCheck className="h-4 w-4 text-[#f3c89b]" /> Every property goes live only after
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
      <div className="border-t border-[#3a281d] py-5 text-center text-xs text-[#9c8777]">
        © {new Date().getFullYear()} JustNest Residences India. PGs, Apartments &amp; Independent Houses — Zero Brokerage.
      </div>
    </footer>
  );
}

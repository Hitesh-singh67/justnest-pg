import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Compass,
  GitCompareArrows,
  Home,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { listPublicPgs } from "@/lib/db";
import { INDIAN_CITY_METADATA } from "@/lib/geo";
import { SearchBar } from "@/components/SearchBar";
import { PgCard } from "@/components/PgCard";

export const dynamic = "force-dynamic";

const FEATURED_CITIES = [
  "Bengaluru",
  "Mumbai",
  "Delhi",
  "Gurugram",
  "Pune",
  "Hyderabad",
  "Noida",
  "Jaipur",
  "Meerut",
];

export default async function HomePage() {
  const viewer = await getSessionUser();
  const { pgs } = await listPublicPgs({ verifiedOnly: false }, viewer);

  const pgCount = pgs.filter((p) => p.propertyType === "PG").length;
  const aptCount = pgs.filter((p) => p.propertyType === "APARTMENT").length;
  const houseCount = pgs.filter((p) => p.propertyType === "INDEPENDENT_HOUSE").length;

  // Mix verified Apartments, Independent Houses, and flagship PGs right in Featured
  const verifiedAll = pgs.filter((p) => p.isFieldVerified);
  const featured = [
    ...verifiedAll.filter((p) => p.propertyType === "APARTMENT").slice(0, 2),
    ...verifiedAll.filter((p) => p.propertyType === "INDEPENDENT_HOUSE").slice(0, 2),
    ...verifiedAll.filter((p) => p.propertyType === "PG").slice(0, 2),
  ].slice(0, 6);

  const totalAvailableUnits = pgs.reduce((sum, p) => sum + p.totalAvailableBeds, 0);

  const quickCollections = [
    { label: "PGs & Co-Living", href: "/search?propertyType=PG" },
    { label: "Furnished Apartments", href: "/search?propertyType=APARTMENT" },
    { label: "Independent Houses", href: "/search?propertyType=INDEPENDENT_HOUSE" },
    { label: "Girls Safe-Stay", href: "/search?gender=GIRLS" },
    { label: "2 BHK Homes", href: "/search?sharing=TWO_BHK" },
    { label: "Zero Curfew", href: "/search?curfew=No%20Curfew" },
  ];

  const categories = [
    {
      type: "PG",
      title: "PGs & Co-Living Suites",
      subtitle: "Chef meals, fiber WiFi, housekeeping & zero-brokerage private/shared rooms.",
      count: pgCount,
      minRent: Math.min(...pgs.filter((p) => p.propertyType === "PG").map((p) => p.startingRent), 5500),
      href: "/search?propertyType=PG",
      icon: Users,
      accent: "from-emerald-500/15 to-teal-500/5 border-teal-200/80 text-brand-700",
      pill: "Student & Tech Favorite",
    },
    {
      type: "APARTMENT",
      title: "Apartments & Studios",
      subtitle: "Curated Studio, 1 BHK & 2 BHK flats with modern kitchens near metro hubs.",
      count: aptCount,
      minRent: Math.min(...pgs.filter((p) => p.propertyType === "APARTMENT").map((p) => p.startingRent), 26000),
      href: "/search?propertyType=APARTMENT",
      icon: Building2,
      accent: "from-indigo-500/15 to-slate-500/5 border-indigo-200/80 text-indigo-800",
      pill: "Move-In Ready Homes",
    },
    {
      type: "INDEPENDENT_HOUSE",
      title: "Independent Houses & Villas",
      subtitle: "Private gardens, terrace lounges, multi-car garages & serene family living.",
      count: houseCount,
      minRent: Math.min(
        ...pgs.filter((p) => p.propertyType === "INDEPENDENT_HOUSE").map((p) => p.startingRent),
        32000
      ),
      href: "/search?propertyType=INDEPENDENT_HOUSE",
      icon: Home,
      accent: "from-amber-500/20 to-orange-500/5 border-amber-200/80 text-amber-900",
      pill: "Signature Estates",
    },
  ];

  return (
    <div>
      {/* Architectural Dark Emerald-Obsidian Luxury Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#051816] via-[#092b28] to-[#0d4d46] pb-20 pt-10 text-white sm:pb-24 sm:pt-14">
        <div className="bg-arch-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#e8b86d]/18 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-6 h-80 w-80 rounded-full bg-teal-400/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Headline + Multi-Property Search */}
            <div className="lg:col-span-8">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-teal-50 ring-1 ring-[#e8b86d]/35 backdrop-blur-md">
                <Award className="h-4 w-4 text-[#e8b86d]" />
                JustNest Pan-India • Verified PGs, Apartments &amp; Independent Houses • Zero Brokerage
              </div>

              <h1 className="text-3xl font-black leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.35rem]">
                Discover Handpicked Homes{" "}
                <span className="font-editorial italic font-normal text-[#e8b86d]">
                  Across India.
                </span>
              </h1>
              <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-teal-100/85 sm:text-base">
                From lively student PGs and boutique co-living suites to designer apartments and
                private independent villas across Bengaluru, Mumbai, Delhi NCR, Pune, Hyderabad &amp;
                more.
              </p>

              {/* Multi-Property Search Bar */}
              <div className="mt-7 text-slate-900">
                <SearchBar />
              </div>

              {/* Quick Filter Pills */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {quickCollections.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-teal-50 ring-1 ring-white/20 backdrop-blur transition hover:bg-[#e8b86d] hover:text-[#051816] hover:ring-[#e8b86d]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Pan-India Live Inventory Card */}
            <div className="lg:col-span-4">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/15 pb-3.5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#e8b86d]">
                      Pan-India Live Collection
                    </p>
                    <p className="text-lg font-extrabold text-white">Verified Stays &amp; Homes</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e8b86d]/15 text-[#e8b86d] ring-1 ring-[#e8b86d]/30">
                    <Compass className="h-5 w-5" />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-black/25 p-3 text-center">
                    <p className="text-[10px] text-teal-200">PGs</p>
                    <p className="text-xl font-black text-white">{pgCount}</p>
                  </div>
                  <div className="rounded-2xl bg-black/25 p-3 text-center">
                    <p className="text-[10px] text-teal-200">Apartments</p>
                    <p className="text-xl font-black text-[#e8b86d]">{aptCount}</p>
                  </div>
                  <div className="rounded-2xl bg-black/25 p-3 text-center">
                    <p className="text-[10px] text-teal-200">Villas</p>
                    <p className="text-xl font-black text-emerald-300">{houseCount}</p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-2xl bg-black/20 px-3.5 py-2.5 text-xs">
                  <span className="text-teal-100">Ready-to-move beds &amp; units</span>
                  <span className="font-black text-[#e8b86d]">{totalAvailableUnits} available</span>
                </div>

                <div className="mt-4 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-teal-200">
                    Top Cities
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {["Bengaluru", "Mumbai", "Gurugram", "Pune"].map((city) => (
                      <Link
                        key={city}
                        href={`/search?city=${encodeURIComponent(city)}`}
                        className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white hover:text-[#082220]"
                      >
                        <span>{city}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ))}
                  </div>
                </div>

                <Link
                  href="/owner"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#e8b86d] to-[#d69e4e] py-2.5 text-xs font-extrabold text-[#061c1a] shadow-lg transition hover:brightness-105"
                >
                  List Your PG, Flat or House <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping 3-Card Category Architecture */}
      <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.type}
              href={cat.href}
              className="group relative overflow-hidden rounded-3xl border border-stone-200/90 bg-white p-6 shadow-xl shadow-stone-900/5 transition-all duration-200 hover:-translate-y-1 hover:border-brand-500 hover:shadow-2xl"
            >
              <div className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r px-3 py-1 text-[11px] font-bold ${cat.accent}`}>
                <cat.icon className="h-3.5 w-3.5" />
                {cat.pill}
              </div>
              <h2 className="mt-3.5 text-xl font-extrabold text-[#082220] group-hover:text-brand-600">
                {cat.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{cat.subtitle}</p>
              <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-3.5 text-xs">
                <span className="text-slate-500">
                  {cat.count} verified • From{" "}
                  <strong className="text-slate-900">
                    ₹{cat.minRent.toLocaleString("en-IN")}/mo
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-brand-600 transition-transform group-hover:translate-x-0.5">
                  Explore <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Cities Across India */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Pan-India Network
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-[#082220] sm:text-3xl">
              Explore Stays in Top Indian Cities
            </h2>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-xs transition hover:border-brand-500 hover:text-brand-600"
          >
            Browse All Cities <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_CITIES.map((cityName) => {
            const cityListings = pgs.filter((p) => p.city === cityName);
            const meta = INDIAN_CITY_METADATA[cityName];
            const minRent = cityListings.length
              ? Math.min(...cityListings.map((p) => p.startingRent))
              : 0;
            return (
              <Link
                key={cityName}
                href={`/search?city=${encodeURIComponent(cityName)}`}
                className="group flex flex-col justify-between rounded-3xl border border-stone-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                      <MapPin className="h-3 w-3" /> {meta?.badge || "Verified Hub"}
                    </span>
                    <span className="rounded-lg bg-stone-100 px-2.5 py-0.5 text-xs font-extrabold text-slate-800">
                      {cityListings.length} Stays
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold text-[#082220] group-hover:text-brand-600">
                    {cityName}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {meta?.hubs || "Prime residential neighborhoods & transit corridors"}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                  <span className="text-slate-600">
                    Starting{" "}
                    <strong className="text-slate-900">
                      ₹{minRent ? minRent.toLocaleString("en-IN") : "7,500"}/mo
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-brand-600">
                    View Homes <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Verified PGs, Apartments & Villas */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700">
              <Sparkles className="h-3.5 w-3.5 text-[#d69e4e]" /> Handpicked Signature Collection
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-[#082220] sm:text-3xl">
              Featured PGs, Apartments &amp; Houses
            </h2>
          </div>
          <Link
            href="/search?verifiedOnly=true"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#082220] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700"
          >
            All Verified Stays <ArrowRight className="h-3.5 w-3.5 text-[#e8b86d]" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((pg) => (
            <PgCard key={pg.id} pg={pg} />
          ))}
        </div>
      </section>

      {/* Why JustNest Trust Strip + Owner Showcase */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm md:grid-cols-3 sm:p-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#082220]">Verified Owners &amp; Visits</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Every PG, apartment &amp; villa undergoes admin authenticity review before going live.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-800">
              <GitCompareArrows className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#082220]">Side-by-Side Comparison</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Compare up to 3 stays across rent, security deposit, commute distance &amp; rules.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#082220]">Zero Brokerage Guarantee</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Reveal verified owner contact details directly and schedule visits with zero middleman fee.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#061c1a] via-[#0a3c37] to-[#0d5c55] p-8 text-white shadow-xl md:flex-row md:items-center sm:p-10">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#e8b86d]">
              <Sparkles className="h-3.5 w-3.5" /> For Property Owners &amp; Operators
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
              Own a PG, Furnished Flat or Independent House?
            </h2>
            <p className="mt-2 text-sm text-teal-100/85">
              Publish rooms, BHK units, and live vacancy in minutes. Connect directly with verified
              students, tech professionals, and families across India.
            </p>
          </div>
          <Link
            href="/owner"
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-[#e8b86d] px-6 py-3.5 text-sm font-extrabold text-[#061c1a] shadow-lg transition hover:brightness-105"
          >
            List Property Free <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

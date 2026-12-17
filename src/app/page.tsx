import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  CheckCircle2,
  Compass,
  GitCompareArrows,
  MapPin,
  ShieldCheck,
  Utensils,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { listPublicPgs } from "@/lib/db";
import { DELHI_NCR_CITIES } from "@/lib/geo";
import { SearchBar } from "@/components/SearchBar";
import { PgCard } from "@/components/PgCard";

export const dynamic = "force-dynamic";

const NCR_CITY_META: Record<string, { badge: string; hubs: string }> = {
  Delhi: { badge: "DU & Metro Hubs", hubs: "North Campus • Hauz Khas • Mukherjee Nagar" },
  Gurugram: { badge: "Corporate & B-School", hubs: "DLF Cyber City • Sector 45 • Udyog Vihar • MDI" },
  Noida: { badge: "IT & Campus Hub", hubs: "Sector 62 • Amity Sector 126 • Sector 18" },
  "Greater Noida": { badge: "Knowledge Park", hubs: "Knowledge Park II & III • Sharda • Pari Chowk" },
  Ghaziabad: { badge: "NCR Commuter Hub", hubs: "Indirapuram • Vaishali Metro • Kaushambi" },
  Faridabad: { badge: "South NCR Hub", hubs: "Sector 15 • Bata Chowk Metro • NIT" },
  Meerut: { badge: "NCR Student Hub", hubs: "MIET Modipuram • CCSU • Subharti • Saket" },
};

export default async function HomePage() {
  const viewer = await getSessionUser();
  const { pgs } = await listPublicPgs({ verifiedOnly: false }, viewer);

  const featured = pgs.filter((p) => p.isFieldVerified).slice(0, 6);
  const totalVacantBeds = pgs.reduce((sum, p) => sum + p.totalAvailableBeds, 0);

  const quickCollections = [
    { label: "Boys PG", href: "/search?gender=BOYS" },
    { label: "Girls Safe-Stay", href: "/search?gender=GIRLS" },
    { label: "Co-Living PG", href: "/search?gender=CO_LIVING" },
    { label: "Single Room", href: "/search?sharing=SINGLE" },
    { label: "Meals Included", href: "/search?foodIncluded=true" },
    { label: "24x7 No Curfew", href: "/search?curfew=No%20Curfew" },
  ];

  return (
    <div>
      {/* Original JustNest Editorial Split Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0b3b38] via-[#0f5b55] to-[#134e4a] pb-16 pt-10 text-white sm:pb-20 sm:pt-14">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#e76f51]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-8 h-72 w-72 rounded-full bg-teal-300/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Headline + Search */}
            <div className="lg:col-span-8">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-teal-100 ring-1 ring-white/20 backdrop-blur">
                <ShieldCheck className="h-4 w-4 text-[#f4a261]" />
                JustNest PG-Only Standard • Zero Flats, Zero Plots, Zero Brokerage
              </div>

              <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">
                Find Your Verified PG Nest{" "}
                <span className="text-[#f4a261]">Across Delhi NCR.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-teal-100/90 sm:text-base">
                Compare real bed availability, weekly tiffin menus, curfew rules, and walking
                distance to colleges &amp; metro hubs across Delhi, Gurugram, Noida, Greater Noida,
                Ghaziabad, Faridabad &amp; Meerut.
              </p>

              {/* Search Bar */}
              <div className="mt-7 text-slate-900">
                <SearchBar />
              </div>

              {/* Quick Filter Pills */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {quickCollections.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white hover:text-brand-700"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Unique NCR Snapshot Card */}
            <div className="lg:col-span-4">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/15 pb-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-teal-200">
                      Delhi NCR Live Pulse
                    </p>
                    <p className="text-lg font-extrabold text-white">Verified Bed Inventory</p>
                  </div>
                  <Compass className="h-6 w-6 text-[#f4a261]" />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-black/20 p-3">
                    <p className="text-[11px] text-teal-200">Verified PGs</p>
                    <p className="text-2xl font-black text-white">{pgs.length}</p>
                  </div>
                  <div className="rounded-2xl bg-black/20 p-3">
                    <p className="text-[11px] text-teal-200">Vacant Beds</p>
                    <p className="text-2xl font-black text-[#f4a261]">{totalVacantBeds}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-200">
                    Top Student &amp; Tech Corridors
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {["Delhi", "Gurugram", "Noida", "Meerut"].map((city) => (
                      <Link
                        key={city}
                        href={`/search?city=${encodeURIComponent(city)}`}
                        className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white hover:text-brand-700"
                      >
                        <span>{city}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ))}
                  </div>
                </div>

                <Link
                  href="/owner"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-coral-500 py-2.5 text-xs font-bold text-white shadow transition hover:bg-coral-600"
                >
                  List Your PG on JustNest <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Bento Strip */}
      <section className="mx-auto -mt-6 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-3 rounded-3xl border border-stone-200 bg-white p-4 shadow-md md:grid-cols-3 sm:p-5">
          <div className="flex items-center gap-3 rounded-2xl bg-stone-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 font-black">
              1
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900">Filter by College or Metro</p>
              <p className="text-[11px] text-slate-500">
                Distance, curfew, meals, AC &amp; sharing bed count upfront.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-stone-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 font-black">
              <GitCompareArrows className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900">Compare up to 3 Nests</p>
              <p className="text-[11px] text-slate-500">
                Side-by-side rent, deposit, food &amp; house rules check.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-stone-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 font-black">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900">Direct Owner Visits</p>
              <p className="text-[11px] text-slate-500">
                Unlock owner phone via WhatsApp/Mobile OTP — zero brokerage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Delhi NCR Cities */}
      <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Delhi NCR Region Only
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
              Explore PGs by NCR City
            </h2>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            View all PGs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DELHI_NCR_CITIES.map((cityName) => {
            const cityPgs = pgs.filter((p) => p.city === cityName);
            const meta = NCR_CITY_META[cityName];
            const minRent = cityPgs.length
              ? Math.min(...cityPgs.map((p) => p.startingRent))
              : 0;
            return (
              <Link
                key={cityName}
                href={`/search?city=${encodeURIComponent(cityName)}`}
                className="group flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-brand-500 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                      <MapPin className="h-3 w-3" /> {meta.badge}
                    </span>
                    <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-xs font-extrabold text-slate-800">
                      {cityPgs.length} PGs
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold text-slate-900 group-hover:text-brand-600">
                    PGs in {cityName}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">{meta.hubs}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                  <span className="text-slate-600">
                    From{" "}
                    <strong className="text-slate-900">
                      ₹{minRent ? minRent.toLocaleString("en-IN") : "6,500"}/mo
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-brand-600">
                    Explore <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Verified PGs */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Field Audited &amp; Admin Approved
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
              Featured Verified PGs
            </h2>
          </div>
          <Link
            href="/search?verifiedOnly=true"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            Explore all verified PGs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((pg) => (
            <PgCard key={pg.id} pg={pg} />
          ))}
        </div>
      </section>

      {/* Trust Strip */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 rounded-3xl bg-[#0b2725] p-6 text-white sm:grid-cols-2 lg:grid-cols-4 sm:p-8">
          <div className="space-y-2">
            <CheckCircle2 className="h-6 w-6 text-teal-400" />
            <h3 className="text-base font-bold">Strictly PGs Only</h3>
            <p className="text-xs text-stone-300">
              Zero flats, zero plots, zero full-house distractions. Built only for bed-wise PG living.
            </p>
          </div>
          <div className="space-y-2">
            <ShieldCheck className="h-6 w-6 text-teal-400" />
            <h3 className="text-base font-bold">Admin Verified First</h3>
            <p className="text-xs text-stone-300">
              Listings go live only after JustNest verifies PG rules, sharing beds, and safety.
            </p>
          </div>
          <div className="space-y-2">
            <Utensils className="h-6 w-6 text-[#f4a261]" />
            <h3 className="text-base font-bold">Transparent Food &amp; Curfew</h3>
            <p className="text-xs text-stone-300">
              Inspect weekly tiffin menus, deposit terms, and curfew hours before booking a visit.
            </p>
          </div>
          <div className="space-y-2">
            <BedDouble className="h-6 w-6 text-coral-500" />
            <h3 className="text-base font-bold">Compare &amp; Direct Contact</h3>
            <p className="text-xs text-stone-300">
              Compare up to 3 PGs side-by-side and unlock owner numbers safely via OTP.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

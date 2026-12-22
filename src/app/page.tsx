import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  GitCompareArrows,
  Home,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { listPublicPgs } from "@/lib/db";
import { INDIAN_CITY_METADATA } from "@/lib/geo";
import { SearchBar } from "@/components/SearchBar";
import { HomeShowcaseClient } from "@/components/HomeShowcaseClient";
import { SavingsCalculator } from "@/components/SavingsCalculator";

export const dynamic = "force-dynamic";

const CITY_GALLERY: Array<{ city: string; image: string; tagline: string }> = [
  {
    city: "Bengaluru",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80",
    tagline: "Indiranagar • Koramangala • Whitefield",
  },
  {
    city: "Mumbai",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80",
    tagline: "Bandra West • Powai • BKC",
  },
  {
    city: "Delhi",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
    tagline: "Hauz Khas • North Campus • GK",
  },
  {
    city: "Gurugram",
    image: "https://images.unsplash.com/photo-1560448075-bb485b067938?auto=format&fit=crop&w=900&q=80",
    tagline: "DLF Cyber City • Golf Course Rd",
  },
  {
    city: "Pune",
    image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80",
    tagline: "Koregaon Park • Hinjewadi • Baner",
  },
  {
    city: "Hyderabad",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
    tagline: "Jubilee Hills • Gachibowli • HITEC",
  },
  {
    city: "Jaipur",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
    tagline: "Vaishali Nagar • C-Scheme • Malviya",
  },
  {
    city: "Noida",
    image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80",
    tagline: "Sector 62 • Sector 18 • Expressway",
  },
  {
    city: "Meerut",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80",
    tagline: "Modipuram • CCSU • Saket",
  },
];

export default async function HomePage() {
  const viewer = await getSessionUser();
  const { pgs } = await listPublicPgs({ verifiedOnly: false }, viewer);

  const pgCount = pgs.filter((p) => p.propertyType === "PG").length;
  const aptCount = pgs.filter((p) => p.propertyType === "APARTMENT").length;
  const houseCount = pgs.filter((p) => p.propertyType === "INDEPENDENT_HOUSE").length;
  const totalAvailableUnits = pgs.reduce((sum, p) => sum + p.totalAvailableBeds, 0);

  const spotlight =
    pgs.find((p) => p.propertyType === "APARTMENT" && p.isFieldVerified) ||
    pgs.find((p) => p.isFieldVerified) ||
    pgs[0];

  const quickCollections = [
    { label: "PGs & Co-Living", href: "/search?propertyType=PG" },
    { label: "Furnished Apartments", href: "/search?propertyType=APARTMENT" },
    { label: "Independent Houses", href: "/search?propertyType=INDEPENDENT_HOUSE" },
    { label: "Girls Safe-Stay", href: "/search?gender=GIRLS" },
    { label: "2 BHK Homes", href: "/search?sharing=TWO_BHK" },
    { label: "24x7 Access", href: "/search?curfew=No%20Curfew" },
  ];

  const categories = [
    {
      type: "PG",
      title: "PGs & Co-Living Suites",
      subtitle: "Chef meals, fiber WiFi, housekeeping & zero-brokerage private or shared rooms.",
      count: pgCount,
      minRent: Math.min(...pgs.filter((p) => p.propertyType === "PG").map((p) => p.startingRent), 5500),
      href: "/search?propertyType=PG",
      icon: Users,
      badge: "Students & Young Pros",
      img: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80",
    },
    {
      type: "APARTMENT",
      title: "Designer Apartments",
      subtitle: "Move-in ready Studio, 1 BHK & 2 BHK apartments near metro & tech parks.",
      count: aptCount,
      minRent: Math.min(...pgs.filter((p) => p.propertyType === "APARTMENT").map((p) => p.startingRent), 26000),
      href: "/search?propertyType=APARTMENT",
      icon: Building2,
      badge: "Furnished Flats",
      img: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80",
    },
    {
      type: "INDEPENDENT_HOUSE",
      title: "Independent Houses & Villas",
      subtitle: "Private gardens, terrace lounges, multi-car garages & spacious family living.",
      count: houseCount,
      minRent: Math.min(
        ...pgs.filter((p) => p.propertyType === "INDEPENDENT_HOUSE").map((p) => p.startingRent),
        32000
      ),
      href: "/search?propertyType=INDEPENDENT_HOUSE",
      icon: Home,
      badge: "Signature Villas",
      img: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80",
    },
  ];

  return (
    <div>
      {/* Warm Espresso & Copper Luxury Hospitality Hero */}
      <section className="relative overflow-hidden bg-[#1a120d] pb-24 pt-12 text-white sm:pb-28 sm:pt-16">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#1a120d]/95 via-[#2e2017]/90 to-[#593a26]/80" />
        <div className="bg-arch-grid pointer-events-none absolute inset-0 opacity-65" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#d99b5f]/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Editorial Headline + Search Command Center */}
            <div className="animate-fade-up lg:col-span-8">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-[#f3e3ce] ring-1 ring-[#f3c89b]/40 backdrop-blur-md">
                <Award className="h-4 w-4 text-[#f3c89b]" />
                Signature Hospitality Living • PGs, Apartments &amp; Independent Houses • Zero Brokerage
              </div>

              <h1 className="font-editorial text-3xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.55rem]">
                Handcrafted Stays Across{" "}
                <span className="italic font-normal text-[#f3c89b]">India.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#ead8c3]/90 sm:text-base">
                Explore field-verified student PGs, boutique co-living suites, furnished apartments,
                and private independent villas across 18+ Indian cities — directly from verified
                owners.
              </p>

              {/* Multi-Category Search Bar */}
              <div className="mt-7 text-[#201814]">
                <SearchBar />
              </div>

              {/* Quick Filter Pills */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {quickCollections.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#f3e3ce] ring-1 ring-white/20 backdrop-blur-md transition hover:bg-[#f3c89b] hover:text-[#1e1510] hover:ring-[#f3c89b]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Floating Spotlight Residence + Stats Card */}
            <div className="animate-fade-up lg:col-span-4">
              <div className="overflow-hidden rounded-3xl border border-[#f3c89b]/25 bg-white/10 shadow-2xl backdrop-blur-xl">
                {spotlight && (
                  <Link href={`/pg/${spotlight.slug}`} className="group relative block h-44 overflow-hidden">
                    <img
                      src={spotlight.photos[0]}
                      alt={spotlight.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1a120d]/95 via-[#1a120d]/30 to-transparent" />
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="rounded-full bg-[#f3c89b] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#1e1510]">
                        Featured Spotlight
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                        <Star className="h-3 w-3 fill-[#f3c89b] text-[#f3c89b]" />
                        {spotlight.avgRating > 0 ? spotlight.avgRating.toFixed(1) : "4.9"}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="font-editorial line-clamp-1 text-sm font-bold text-white">
                        {spotlight.title}
                      </p>
                      <p className="mt-0.5 flex items-center justify-between text-xs text-[#ead8c3]">
                        <span>
                          {spotlight.locality}, {spotlight.city}
                        </span>
                        <span className="font-black text-[#f3c89b]">
                          ₹{spotlight.startingRent.toLocaleString("en-IN")}/mo
                        </span>
                      </p>
                    </div>
                  </Link>
                )}

                <div className="p-4">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-2xl bg-black/25 p-2.5">
                      <p className="text-[10px] text-[#d6c3ac]">PGs</p>
                      <p className="text-lg font-black text-white">{pgCount}</p>
                    </div>
                    <div className="rounded-2xl bg-black/25 p-2.5">
                      <p className="text-[10px] text-[#d6c3ac]">Flats</p>
                      <p className="text-lg font-black text-[#f3c89b]">{aptCount}</p>
                    </div>
                    <div className="rounded-2xl bg-black/25 p-2.5">
                      <p className="text-[10px] text-[#d6c3ac]">Villas</p>
                      <p className="text-lg font-black text-emerald-300">{houseCount}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between rounded-xl bg-black/25 px-3 py-2 text-xs">
                    <span className="text-[#ead8c3]">Ready beds &amp; homes</span>
                    <span className="font-black text-[#f3c89b]">{totalAvailableUnits} live</span>
                  </div>

                  <Link
                    href="/owner"
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d99b5f] to-[#b4692e] py-2.5 text-xs font-extrabold text-white shadow-lg transition hover:brightness-110"
                  >
                    List Your Property Free <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Architectural Visual Category Cards */}
      <section className="relative z-10 mx-auto -mt-14 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.type}
              href={cat.href}
              className="group overflow-hidden rounded-3xl border border-[#e6dac9] bg-[#fffdf9] shadow-xl shadow-[#261b15]/10 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#b4692e] hover:shadow-2xl"
            >
              <div className="relative h-40 overflow-hidden bg-[#efe6d8]">
                <img
                  src={cat.img}
                  alt={cat.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1e1510]/85 via-[#1e1510]/20 to-transparent" />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#fffdf9]/95 px-3 py-1 text-[11px] font-bold text-[#261b15] shadow-sm">
                  <cat.icon className="h-3.5 w-3.5 text-[#b4692e]" />
                  {cat.badge}
                </span>
                <span className="absolute bottom-3 left-4 text-xs font-extrabold text-[#f3c89b]">
                  {cat.count} verified • From ₹{cat.minRent.toLocaleString("en-IN")}/mo
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-editorial text-lg font-bold text-[#201814] group-hover:text-[#9a5420]">
                    {cat.title}
                  </h2>
                  <ArrowRight className="h-4 w-4 text-[#b4692e] transition-transform group-hover:translate-x-1" />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#786557]">{cat.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive Signature Collection */}
      <HomeShowcaseClient listings={pgs} />

      {/* Interactive Zero-Brokerage Savings Calculator */}
      <SavingsCalculator />

      {/* Editorial Photo-Backed Pan-India Cities Showcase */}
      <section className="mx-auto mt-18 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#b4692e]">
              Pan-India Network
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-[#201814] sm:text-3xl">
              Explore Top Cities Across India
            </h2>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6dac9] bg-[#fffdf9] px-4 py-2 text-xs font-bold text-[#201814] shadow-xs transition hover:border-[#b4692e] hover:text-[#9a5420]"
          >
            View All Destinations <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CITY_GALLERY.map((item) => {
            const cityListings = pgs.filter((p) => p.city === item.city);
            const meta = INDIAN_CITY_METADATA[item.city];
            const minRent = cityListings.length
              ? Math.min(...cityListings.map((p) => p.startingRent))
              : 0;
            return (
              <Link
                key={item.city}
                href={`/search?city=${encodeURIComponent(item.city)}`}
                className="group relative h-52 overflow-hidden rounded-3xl border border-[#e6dac9] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
              >
                <img
                  src={item.image}
                  alt={item.city}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a120d]/95 via-[#2e2017]/45 to-black/15" />

                <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                    <MapPin className="h-3 w-3 text-[#f3c89b]" />
                    {meta?.badge || "Verified Hub"}
                  </span>
                  <span className="rounded-full bg-[#f3c89b] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1e1510]">
                    {cityListings.length} Stays
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                  <div>
                    <h3 className="font-editorial text-xl font-bold tracking-tight">{item.city}</h3>
                    <p className="mt-0.5 text-xs text-[#ead8c3]">{item.tagline}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider text-[#d6c3ac]">From</p>
                    <p className="text-sm font-black text-[#f3c89b]">
                      ₹{minRent ? minRent.toLocaleString("en-IN") : "7,500"}/mo
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Luxury Standards Strip + Owner Banner */}
      <section className="mx-auto mt-18 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 rounded-3xl border border-[#e6dac9] bg-[#fffdf9] p-6 shadow-sm md:grid-cols-3 sm:p-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#fbf5ee] text-[#9a5420]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#201814]">Verified Owners &amp; Title Checks</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#786557]">
                Every PG, apartment &amp; villa passes ownership &amp; database verification before appearing live.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-800">
              <GitCompareArrows className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#201814]">Side-by-Side Comparison</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#786557]">
                Compare up to 3 stays across monthly rent, deposit, distance &amp; amenities.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#201814]">₹0 Brokerage Guarantee</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#786557]">
                Unlock owner phone numbers directly and schedule visits with zero middleman fees.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#1e1510] via-[#3a281d] to-[#5e3d28] p-8 text-white shadow-2xl md:flex-row md:items-center sm:p-10">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#f3c89b]">
              <Sparkles className="h-3.5 w-3.5" /> For Property Owners &amp; Operators
            </p>
            <h2 className="font-editorial mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Own a PG, Furnished Flat or Independent House?
            </h2>
            <p className="mt-2 text-sm text-[#ead8c3]">
              Publish rooms, BHK units, and live availability in minutes. Connect directly with
              verified students, professionals, and families across India.
            </p>
          </div>
          <Link
            href="/owner"
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-[#f3c89b] px-6 py-3.5 text-sm font-extrabold text-[#1e1510] shadow-lg transition hover:bg-[#f7d8b5]"
          >
            List Property Free <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

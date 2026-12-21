import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getPgBySlugOrId } from "@/lib/db";
import { PgDetailClient } from "@/components/PgDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pg = await getPgBySlugOrId(slug, null);
  if (!pg) {
    return { title: "Residence Listing | JustNest" };
  }
  return {
    title: `${pg.title} | JustNest`,
    description: `${pg.gender.replace("_", "-")} stay in ${pg.locality}, ${pg.city} starting at ₹${pg.startingRent.toLocaleString("en-IN")}/mo. ${pg.distanceToLandmarkKm} km from ${pg.nearestCollegeOrOffice}.`,
    openGraph: {
      title: pg.title,
      description: pg.description,
      images: pg.photos[0] ? [{ url: pg.photos[0] }] : undefined,
    },
  };
}

export default async function PgDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const viewer = await getSessionUser();
  const pg = await getPgBySlugOrId(slug, viewer);

  if (!pg) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">Listing Unavailable</h1>
        <p className="mt-2 text-sm text-slate-600">
          This residence listing either does not exist or is awaiting Admin verification before going live.
        </p>
        <Link
          href="/search"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Verified Stays
        </Link>
      </div>
    );
  }

  return <PgDetailClient initialPg={pg} />;
}

import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";
import { createOwnerPgListing, getPgsByIds, listPublicPgs } from "@/lib/db";
import { pgListingInputSchema, validateWithPythonService } from "@/lib/pg-validator";
import type { PgGender, PropertyType, SearchFilters, SharingType } from "@/lib/types";

function parseBool(val: string | null): boolean | undefined {
  if (val === "true" || val === "1") return true;
  return undefined;
}

export async function GET(req: Request) {
  try {
    const viewer = await getSessionUser();
    const { searchParams } = new URL(req.url);

    const idsParam = searchParams.get("ids");
    if (idsParam) {
      const ids = idsParam.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3);
      const pgs = await getPgsByIds(ids, viewer);
      return NextResponse.json({ pgs, total: pgs.length });
    }

    const filters: SearchFilters = {
      q: searchParams.get("q") || undefined,
      city: searchParams.get("city") || undefined,
      propertyType: (searchParams.get("propertyType") as PropertyType) || undefined,
      gender: (searchParams.get("gender") as PgGender) || undefined,
      sharing: (searchParams.get("sharing") as SharingType) || undefined,
      minRent: searchParams.get("minRent") ? Number(searchParams.get("minRent")) : undefined,
      maxRent: searchParams.get("maxRent") ? Number(searchParams.get("maxRent")) : undefined,
      foodIncluded: parseBool(searchParams.get("foodIncluded")),
      ac: parseBool(searchParams.get("ac")),
      wifi: parseBool(searchParams.get("wifi")),
      attachedWashroom: parseBool(searchParams.get("attachedWashroom")),
      laundry: parseBool(searchParams.get("laundry")),
      parking: parseBool(searchParams.get("parking")),
      curfew: searchParams.get("curfew") || undefined,
      maxDistanceKm: searchParams.get("maxDistanceKm")
        ? Number(searchParams.get("maxDistanceKm"))
        : undefined,
      landmark: searchParams.get("landmark") || undefined,
      verifiedOnly: parseBool(searchParams.get("verifiedOnly")),
      availableNow: parseBool(searchParams.get("availableNow")),
      sort: (searchParams.get("sort") as SearchFilters["sort"]) || "relevance",
    };

    const { pgs, dataSource } = await listPublicPgs(filters, viewer);
    return NextResponse.json({ pgs, total: pgs.length, dataSource });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch PGs" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || !hasRole(user, ["OWNER"])) {
      return NextResponse.json(
        { error: "Login as a Property Owner to submit a listing." },
        { status: 401 }
      );
    }

    const raw = await req.json();
    const parsed = pgListingInputSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid PG listing payload",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    // Residential stays policy check (also consults Python FastAPI service if running)
    const policyCheck = await validateWithPythonService(parsed.data);
    if (!policyCheck.valid) {
      return NextResponse.json(
        {
          error: policyCheck.errors[0] || "Listing violates JustNest residential rental policy.",
          errors: policyCheck.errors,
        },
        { status: 422 }
      );
    }

    const created = await createOwnerPgListing(user, parsed.data);
    return NextResponse.json(
      {
        ok: true,
        pg: created,
        message: "Property submitted! It is currently on hold pending database verification.",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create PG listing" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getPgBySlugOrId, updateOwnerPgListing } from "@/lib/db";
import { validatePgOnlyContent } from "@/lib/pg-validator";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const viewer = await getSessionUser();
    const pg = await getPgBySlugOrId(id, viewer);
    if (!pg) {
      return NextResponse.json({ error: "PG listing not found or pending verification." }, { status: 404 });
    }
    return NextResponse.json({ pg });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load PG details" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || !hasRole(user, ["OWNER", "ADMIN"])) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();

    if (body.title || body.description) {
      const check = validatePgOnlyContent({
        propertyType: body.propertyType || "PG",
        pgOnlyConfirmed: true,
        title: body.title || "Verified Stay",
        description: body.description || "Verified residential stay listing on JustNest",
        sharingOptions: body.sharingOptions || [{ sharingType: "DOUBLE", totalBeds: 1, availableBeds: 1 }],
      });
      if (!check.valid) {
        return NextResponse.json({ error: check.errors[0], errors: check.errors }, { status: 422 });
      }
    }

    const updated = await updateOwnerPgListing(id, user, body);
    if (!updated) {
      return NextResponse.json({ error: "PG not found or permission denied" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, pg: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update PG" },
      { status: 500 }
    );
  }
}

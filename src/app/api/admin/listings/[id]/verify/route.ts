import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";
import { verifyListingAsAdmin } from "@/lib/db";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || !hasRole(user, ["ADMIN"])) {
    return NextResponse.json({ error: "Admin access required" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await req.json()) as {
    action?: "APPROVE" | "REJECT" | "SUSPEND";
    isFieldVerified?: boolean;
    notes?: string;
  };

  if (!body.action || !["APPROVE", "REJECT", "SUSPEND"].includes(body.action)) {
    return NextResponse.json({ error: "Invalid verification action" }, { status: 400 });
  }

  const pg = await verifyListingAsAdmin({
    pgId: id,
    admin: user,
    action: body.action,
    isFieldVerified: body.isFieldVerified,
    notes: body.notes,
  });

  if (!pg) {
    return NextResponse.json({ error: "PG listing not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, pg });
}

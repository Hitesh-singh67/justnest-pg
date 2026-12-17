import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";
import { updateVisitStatusByOwner } from "@/lib/db";
import type { VisitStatus } from "@/lib/types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || !hasRole(user, ["OWNER", "ADMIN"])) {
    return NextResponse.json({ error: "Owner authorization required" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await req.json()) as { status?: VisitStatus; ownerNote?: string };
  if (!body.status || !["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid visit status" }, { status: 400 });
  }

  const updated = await updateVisitStatusByOwner(id, user, body.status, body.ownerNote);
  if (!updated) {
    return NextResponse.json({ error: "Visit request not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, visit: updated });
}

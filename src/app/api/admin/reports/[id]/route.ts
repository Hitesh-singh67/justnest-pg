import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";
import { resolveReportAsAdmin } from "@/lib/db";
import type { ReportStatus } from "@/lib/types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || !hasRole(user, ["ADMIN"])) {
    return NextResponse.json({ error: "Admin access required" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await req.json()) as {
    status?: ReportStatus;
    resolution?: string;
    suspendListing?: boolean;
  };

  if (!body.status || !["OPEN", "UNDER_REVIEW", "RESOLVED", "DISMISSED"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid report status" }, { status: 400 });
  }

  const report = await resolveReportAsAdmin({
    reportId: id,
    admin: user,
    status: body.status,
    resolution: body.resolution || "Reviewed by Admin",
    suspendListing: Boolean(body.suspendListing),
  });

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, report });
}

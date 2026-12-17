import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getAdminDashboardData } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !hasRole(user, ["ADMIN"])) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  const data = await getAdminDashboardData(user);
  return NextResponse.json(data);
}

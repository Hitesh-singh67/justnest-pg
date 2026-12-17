import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";
import { getOwnerDashboardData } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !hasRole(user, ["OWNER", "ADMIN"])) {
    return NextResponse.json(
      { error: "Login as a PG Owner to access Owner Dashboard." },
      { status: 401 }
    );
  }

  const data = await getOwnerDashboardData(user);
  return NextResponse.json(data);
}

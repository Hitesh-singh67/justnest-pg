import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createVisitAndLead, getTenantVisits } from "@/lib/db";
import type { SharingType } from "@/lib/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ visits: [], authenticated: false });
  }
  const visits = await getTenantVisits(user.id);
  return NextResponse.json({ visits, authenticated: true });
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please login to book a PG visit." },
        { status: 401 }
      );
    }

    const body = (await req.json()) as {
      pgId?: string;
      sharingType?: SharingType;
      preferredDate?: string;
      preferredSlot?: string;
      message?: string;
    };

    if (!body.pgId || !body.preferredDate || !body.preferredSlot) {
      return NextResponse.json(
        { error: "PG ID, preferred date, and time slot are required." },
        { status: 400 }
      );
    }

    const visit = await createVisitAndLead({
      pgId: body.pgId,
      tenant: user,
      sharingType: body.sharingType,
      preferredDate: body.preferredDate,
      preferredSlot: body.preferredSlot,
      message: body.message,
    });

    return NextResponse.json({ ok: true, visit }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to book visit" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { recordPhoneRevealLead } from "@/lib/db";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please login with Phone OTP to view the PG owner's phone number." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const phone = await recordPhoneRevealLead(id, user);
  if (!phone) {
    return NextResponse.json({ error: "PG not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, ownerPhone: phone });
}

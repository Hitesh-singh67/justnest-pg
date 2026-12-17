import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getPgsByIds, getUserShortlistIds, toggleUserShortlist } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ids: [], pgs: [], authenticated: false });
  }
  const ids = await getUserShortlistIds(user.id);
  const pgs = await getPgsByIds(ids, user);
  return NextResponse.json({ ids, pgs, authenticated: true });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Login with Phone OTP to save PGs to your shortlist." },
      { status: 401 }
    );
  }

  const body = (await req.json()) as { pgId?: string };
  if (!body.pgId) {
    return NextResponse.json({ error: "pgId is required" }, { status: 400 });
  }

  const result = await toggleUserShortlist(user.id, body.pgId);
  return NextResponse.json({ ok: true, ...result });
}

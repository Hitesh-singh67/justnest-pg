import { NextResponse } from "next/server";
import { getClearCookieConfig, getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user });
}

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(getClearCookieConfig());
  return res;
}

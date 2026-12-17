import { NextResponse } from "next/server";
import { getClearCookieConfig } from "@/lib/auth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(getClearCookieConfig());
  return res;
}

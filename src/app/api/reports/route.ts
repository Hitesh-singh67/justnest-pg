import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createListingReport } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please login with Phone OTP to report a listing." },
        { status: 401 }
      );
    }

    const body = (await req.json()) as {
      pgId?: string;
      reason?: string;
      details?: string;
    };

    if (!body.pgId || !body.reason) {
      return NextResponse.json({ error: "PG ID and reason are required." }, { status: 400 });
    }

    const report = await createListingReport({
      pgId: body.pgId,
      reporter: user,
      reason: body.reason,
      details: body.details?.trim(),
    });

    return NextResponse.json({ ok: true, report }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit report" },
      { status: 500 }
    );
  }
}

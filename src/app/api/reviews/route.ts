import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { addReviewToPg } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Login with Phone OTP to submit a review." }, { status: 401 });
    }

    const body = (await req.json()) as {
      pgId?: string;
      rating?: number;
      cleanliness?: number;
      food?: number;
      safety?: number;
      valueForMoney?: number;
      comment?: string;
      stayDuration?: string;
    };

    if (!body.pgId || !body.comment || body.comment.trim().length < 5) {
      return NextResponse.json({ error: "Please write a review comment (min 5 characters)." }, { status: 400 });
    }

    const clamp = (n?: number) => Math.min(5, Math.max(1, Math.round(n || 5)));
    const review = await addReviewToPg({
      pgId: body.pgId,
      tenant: user,
      rating: clamp(body.rating),
      cleanliness: clamp(body.cleanliness),
      food: clamp(body.food),
      safety: clamp(body.safety),
      valueForMoney: clamp(body.valueForMoney),
      comment: body.comment.trim(),
      stayDuration: body.stayDuration?.trim() || undefined,
    });

    return NextResponse.json({ ok: true, review }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to post review" },
      { status: 500 }
    );
  }
}

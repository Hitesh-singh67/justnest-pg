import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getRequestOrigin, getSessionCookieConfig, signSessionToken } from "@/lib/auth";
import { upsertGoogleUser } from "@/lib/db";
import type { UserRole } from "@/lib/types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state") || "";
  const appUrl = getRequestOrigin(req);

  const cookieStore = await cookies();
  const savedState = cookieStore.get("justnest_oauth_state")?.value;

  if (!code || !savedState || savedState !== state) {
    return NextResponse.redirect(`${appUrl}/login?error=google_state_mismatch`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${appUrl}/login?google_setup=1`);
  }

  const role: UserRole = state.startsWith("OWNER:") ? "OWNER" : "TENANT";
  const redirectUri = `${appUrl}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) {
      return NextResponse.redirect(`${appUrl}/login?error=google_token_failed`);
    }
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${appUrl}/login?error=google_no_token`);
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!profileRes.ok) {
      return NextResponse.redirect(`${appUrl}/login?error=google_profile_failed`);
    }

    const profile = (await profileRes.json()) as {
      id: string;
      email: string;
      name?: string;
      picture?: string;
    };

    const user = await upsertGoogleUser({
      googleId: profile.id,
      email: profile.email,
      name: profile.name || profile.email.split("@")[0],
      avatarUrl: profile.picture,
      role,
    });

    const sessionToken = signSessionToken(user);
    const dest =
      user.role === "ADMIN" ? "/admin" : user.role === "OWNER" ? "/owner" : "/search";
    const res = NextResponse.redirect(`${appUrl}${dest}`);
    res.cookies.set(getSessionCookieConfig(sessionToken));
    res.cookies.delete("justnest_oauth_state");
    return res;
  } catch {
    return NextResponse.redirect(`${appUrl}/login?error=google_oauth_error`);
  }
}

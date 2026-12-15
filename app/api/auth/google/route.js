import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

import { getClientIp } from "@/lib/request-ip";
import { consumeRateLimit } from "@/services/rateLimitService";

export const runtime = "nodejs";

export async function GET(request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    return NextResponse.redirect(
      new URL("/login?error=google_not_configured", request.url)
    );
  }

  try {
    const rateLimit = await consumeRateLimit({
      scope: "auth:google:start",
      identifier: getClientIp(request.headers),
      limit: 20,
      windowMs: 15 * 60 * 1000,
    });

    if (!rateLimit.allowed) {
      return NextResponse.redirect(
        new URL("/login?error=google_rate_limited", request.url)
      );
    }
  } catch (error) {
    console.error("Google OAuth rate limit failed:", error.message);
    return NextResponse.redirect(
      new URL("/login?error=google_unavailable", request.url)
    );
  }

  const state = randomBytes(32).toString("hex");
  const nonce = randomBytes(32).toString("hex");
  const codeVerifier = randomBytes(32).toString("base64url");

  const codeChallenge = createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  const googleUrl = new URL(
    "https://accounts.google.com/o/oauth2/v2/auth"
  );

  googleUrl.searchParams.set("client_id", clientId);
  googleUrl.searchParams.set("redirect_uri", redirectUri);
  googleUrl.searchParams.set("response_type", "code");
  googleUrl.searchParams.set("scope", "openid email profile");
  googleUrl.searchParams.set("state", state);
  googleUrl.searchParams.set("nonce", nonce);
  googleUrl.searchParams.set("code_challenge", codeChallenge);
  googleUrl.searchParams.set("code_challenge_method", "S256");
  googleUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(googleUrl);

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  };

  response.cookies.set("google_oauth_state", state, cookieOptions);
  response.cookies.set("google_oauth_nonce", nonce, cookieOptions);
  response.cookies.set("google_code_verifier", codeVerifier, cookieOptions);

  return response;
}


import { NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";

import { createSession } from "@/lib/session";
import { getClientIp } from "@/lib/request-ip";
import { consumeRateLimit } from "@/services/rateLimitService";
import { findOrCreateGoogleUser } from "@/services/authService";

export const runtime = "nodejs";

const GOOGLE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs")
);

function redirectToLogin(request, error) {
  const response = NextResponse.redirect(
    new URL(`/login?error=${error}`, request.url)
  );

  response.cookies.delete("google_oauth_state");
  response.cookies.delete("google_oauth_nonce");
  response.cookies.delete("google_code_verifier");

  return response;
}

export async function GET(request) {
  try {
    const rateLimit = await consumeRateLimit({
      scope: "auth:google:callback",
      identifier: getClientIp(request.headers),
      limit: 20,
      windowMs: 15 * 60 * 1000,
    });

    if (!rateLimit.allowed) {
      return redirectToLogin(request, "google_rate_limited");
    }

    const { searchParams } = new URL(request.url);

    const code = searchParams.get("code");
    const returnedState = searchParams.get("state");
    const googleError = searchParams.get("error");

    const savedState = request.cookies.get(
      "google_oauth_state"
    )?.value;

    const codeVerifier = request.cookies.get(
      "google_code_verifier"
    )?.value;
    const savedNonce = request.cookies.get(
      "google_oauth_nonce"
    )?.value;

    if (googleError || !code) {
      return redirectToLogin(request, "google_cancelled");
    }

    if (
      !returnedState ||
      !savedState ||
      returnedState !== savedState ||
      !codeVerifier ||
      !savedNonce
    ) {
      return redirectToLogin(request, "google_invalid_state");
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI;

    if (!clientId || !clientSecret || !redirectUri) {
      return redirectToLogin(request, "google_not_configured");
    }

    // Exchange the authorization code for Google's ID token.
    const tokenResponse = await fetch(
      "https://oauth2.googleapis.com/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
          code_verifier: codeVerifier,
        }),
        cache: "no-store",
      }
    );

    if (!tokenResponse.ok) {
      return redirectToLogin(request, "google_token_failed");
    }

    const tokenData = await tokenResponse.json();

    if (!tokenData.id_token) {
      return redirectToLogin(request, "google_token_invalid");
    }

    // Verify signature, issuer and audience against Google's public keys.
    const { payload } = await jwtVerify(
      tokenData.id_token,
      GOOGLE_JWKS,
      {
        issuer: [
          "https://accounts.google.com",
          "accounts.google.com",
        ],
        audience: clientId,
      }
    );

    if (payload.nonce !== savedNonce) {
      return redirectToLogin(request, "google_invalid_nonce");
    }

    if (
      !payload.sub ||
      !payload.email ||
      payload.email_verified !== true
    ) {
      return redirectToLogin(
        request,
        "google_email_unverified"
      );
    }

    const user = await findOrCreateGoogleUser({
      googleId: payload.sub,
      email: String(payload.email).trim().toLowerCase(),
      name:
        typeof payload.name === "string"
          ? payload.name.trim()
          : "",
    });

    await createSession(user);

    const destination = user.role === "user"
      ? "/account"
      : ["admin", "manager", "staff"].includes(user.role)
        ? "/admin"
        : "/unauthorized";

    const response = NextResponse.redirect(
      new URL(destination, request.url)
    );

    response.cookies.delete("google_oauth_state");
    response.cookies.delete("google_oauth_nonce");
    response.cookies.delete("google_code_verifier");

    return response;
  } catch (error) {
    console.error("Google authentication failed:", error.message);

    const errorCode =
      error.message === "USER_BLOCKED"
        ? "account_blocked"
        : error.message === "GOOGLE_ACCOUNT_CONFLICT"
          ? "google_account_conflict"
          : "google_login_failed";

    return redirectToLogin(request, errorCode);
  }
}

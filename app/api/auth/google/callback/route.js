import { createPublicKey, createVerify } from "node:crypto";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "@/lib/auth/session-token";

export const runtime = "nodejs";

let googleKeys = null;
let googleKeysExpiresAt = 0;

async function getGoogleKeys() {
  if (googleKeys && Date.now() < googleKeysExpiresAt) return googleKeys;

  const response = await fetch("https://www.googleapis.com/oauth2/v3/certs", {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Unable to load Google signing keys.");

  const data = await response.json();
  googleKeys = data.keys || [];
  const cacheControl = response.headers.get("cache-control") || "";
  const maxAge = Number(cacheControl.match(/max-age=(\d+)/)?.[1] || 3600);
  googleKeysExpiresAt = Date.now() + maxAge * 1000;
  return googleKeys;
}

async function verifyGoogleIdToken(token, expectedNonce) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new Error("Invalid Google identity token.");

  const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));

  if (header.alg !== "RS256" || !header.kid) throw new Error("Invalid Google token header.");

  const keys = await getGoogleKeys();
  const jwk = keys.find((key) => key.kid === header.kid);
  if (!jwk) throw new Error("Google signing key was not found.");

  const publicKey = createPublicKey({ key: jwk, format: "jwk" });
  const verifier = createVerify("RSA-SHA256");
  verifier.update(`${parts[0]}.${parts[1]}`);
  verifier.end();

  if (!verifier.verify(publicKey, Buffer.from(parts[2], "base64url"))) {
    throw new Error("Google identity token signature is invalid.");
  }

  const issuerValid = ["https://accounts.google.com", "accounts.google.com"].includes(claims.iss);
  const audienceValid = Array.isArray(claims.aud)
    ? claims.aud.includes(process.env.GOOGLE_CLIENT_ID) && claims.azp === process.env.GOOGLE_CLIENT_ID
    : claims.aud === process.env.GOOGLE_CLIENT_ID;
  const timeValid = Number(claims.exp) > Math.floor(Date.now() / 1000);
  const now = Math.floor(Date.now() / 1000);
  const issuedAtValid = Number.isFinite(claims.iat) && claims.iat <= now + 60;
  const notBeforeValid = claims.nbf === undefined || Number(claims.nbf) <= now + 60;
  const authorizedPartyValid = !claims.azp || claims.azp === process.env.GOOGLE_CLIENT_ID;
  const nonceValid = claims.nonce === expectedNonce;

  if (!issuerValid || !audienceValid || !timeValid || !issuedAtValid || !notBeforeValid || !authorizedPartyValid || !nonceValid || claims.email_verified !== true) {
    throw new Error("Google account verification failed.");
  }

  if (!claims.sub || !claims.email) throw new Error("Google account details are incomplete.");
  return claims;
}

function clearOAuthCookies(response) {
  for (const name of [
    "hajjicare_oauth_state",
    "hajjicare_oauth_nonce",
    "hajjicare_oauth_verifier",
    "hajjicare_oauth_return_to",
  ]) {
    response.cookies.set(name, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }
  return response;
}

function loginError(request, reason = "google") {
  return clearOAuthCookies(
    NextResponse.redirect(new URL(`/login?error=${reason}`, request.url)),
  );
}

function getSafeReturnTo(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/account";
  }

  try {
    const target = new URL(value, "https://hajjicare.local");
    return target.origin === "https://hajjicare.local"
      ? `${target.pathname}${target.search}${target.hash}`
      : "/account";
  } catch {
    return "/account";
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const cookieStore = request.cookies;
  const savedState = cookieStore.get("hajjicare_oauth_state")?.value;
  const nonce = cookieStore.get("hajjicare_oauth_nonce")?.value;
  const verifier = cookieStore.get("hajjicare_oauth_verifier")?.value;
  const returnTo = getSafeReturnTo(cookieStore.get("hajjicare_oauth_return_to")?.value);

  if (!code || !state || !savedState || state !== savedState || !nonce || !verifier) {
    return loginError(request, "google_invalid_state");
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
      cache: "no-store",
    });

    if (!tokenResponse.ok) throw new Error("Google token exchange failed.");
    const tokenData = await tokenResponse.json();
    if (!tokenData.id_token) throw new Error("Google did not return an identity token.");
    const claims = await verifyGoogleIdToken(tokenData.id_token, nonce);

    await connectDB();
    let user = await User.findOne({ googleId: claims.sub }).select("+sessionVersion");

    if (!user) {
      user = await User.findOne({ email: claims.email.toLowerCase() }).select("+googleId +sessionVersion");

      if (user) {
        if (user.googleId && user.googleId !== claims.sub) throw new Error("Google account is already linked.");
        user.googleId = claims.sub;
        user.emailVerified = true;
        // Older accounts may not have authProviders populated yet.
        const authProviders = Array.isArray(user.authProviders) ? user.authProviders : [];
        if (!authProviders.includes("google")) user.authProviders = [...authProviders, "google"];
        if (!user.name && claims.name) user.name = claims.name;
        await user.save();
      } else {
        user = await User.create({
          name: claims.name || claims.email.split("@")[0],
          email: claims.email.toLowerCase(),
          googleId: claims.sub,
          emailVerified: true,
          authProviders: ["google"],
          role: "user",
        });
      }
    }

    if (user.status !== "active") return loginError(request, "account_unavailable");

    const response = NextResponse.redirect(new URL(returnTo, request.url));
    response.cookies.set(SESSION_COOKIE_NAME, createSessionToken(user), sessionCookieOptions());
    return clearOAuthCookies(response);
  } catch (error) {
    // Keep provider/database failures visible in server logs without exposing details to the browser.
    console.error("[Google OAuth] Callback failed:", error instanceof Error ? error.message : "Unknown error");
    return loginError(request, "google");
  }
}

import { randomBytes, createHash } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function getSafeReturnTo(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\\\")) {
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
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  const returnTo = getSafeReturnTo(new URL(request.url).searchParams.get("returnTo"));

  if (!clientId || !process.env.GOOGLE_CLIENT_SECRET || !redirectUri) {
    return NextResponse.redirect(new URL("/login?error=google_not_configured", request.url));
  }

  const state = randomBytes(32).toString("base64url");
  const nonce = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");

  const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorizationUrl.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();

  const response = NextResponse.redirect(authorizationUrl);
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  };

  response.cookies.set("hajjicare_oauth_state", state, cookieOptions);
  response.cookies.set("hajjicare_oauth_nonce", nonce, cookieOptions);
  response.cookies.set("hajjicare_oauth_verifier", verifier, cookieOptions);
  response.cookies.set("hajjicare_oauth_return_to", returnTo, cookieOptions);

  return response;
}

export function getClientIp(requestHeaders) {
  // Prefer the reverse proxy's normalized client IP over forwarded chains.
  const realIp = requestHeaders.get("x-real-ip")?.trim();
  const forwardedFor = requestHeaders.get("x-forwarded-for");
  const firstForwardedIp = forwardedFor?.split(",")[0]?.trim();

  return realIp || firstForwardedIp || "unknown";
}

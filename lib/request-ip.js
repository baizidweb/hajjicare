export function getClientIp(requestHeaders) {
  const forwardedFor = requestHeaders.get("x-forwarded-for");
  const firstForwardedIp = forwardedFor?.split(",")[0]?.trim();
  const realIp = requestHeaders.get("x-real-ip")?.trim();

  return firstForwardedIp || realIp || "unknown";
}

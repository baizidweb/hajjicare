import "server-only";

export async function sendAuthEmail({ to, subject, html }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    throw new Error("Email delivery is not configured. Set RESEND_API_KEY and EMAIL_FROM.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, html }),
    cache: "no-store",
  });

  if (!response.ok) {
    const details = await response.text();
    console.error("Auth email delivery failed:", response.status, details);
    throw new Error("Unable to send authentication email.");
  }

  return response.json();
}

export function createAuthEmailHtml({ title, message, actionLabel, actionUrl, expiry }) {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f7f8f5;padding:32px 16px;font-family:Arial,sans-serif;color:#1f2937">
    <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:32px">
      <p style="margin:0 0 20px;color:#0b5b3b;font-size:13px;font-weight:700;letter-spacing:1px">HAJJICARE</p>
      <h1 style="font-size:24px;margin:0 0 16px">${title}</h1>
      <p style="font-size:15px;line-height:1.7;color:#4b5563">${message}</p>
      <p style="margin:28px 0"><a href="${actionUrl}" style="display:inline-block;background:#0b5b3b;color:#fff;text-decoration:none;padding:13px 22px;border-radius:8px;font-weight:600">${actionLabel}</a></p>
      <p style="font-size:13px;line-height:1.6;color:#6b7280">${expiry}. If you did not request this, you can safely ignore this email.</p>
      <p style="font-size:12px;color:#9ca3af;margin-top:28px">HajjiCare</p>
    </div>
  </body>
</html>`;
}

export const appUrl = () => process.env.APP_URL ?? "http://localhost:3000";

export async function sendEmail(to: string, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;

  if (!key) {
    console.log(`\n[EMAIL to ${to}] ${subject}\n${text}\n`);
    return true;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }),
  });
  if (!res.ok) console.error("Email failed:", res.status, await res.text());
  return res.ok;
}
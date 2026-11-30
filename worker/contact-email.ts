/**
 * The website lead email to StarTech (via Resend), split out of
 * worker/contact.ts. Returns whether Resend accepted it.
 */

import type { Env } from "./env";
import type { Lead } from "./lead";
import { siteSender } from "./resend";
import { escapeHtml } from "./sanitize";

export async function emailLead(
  env: Env,
  lead: Lead,
  { topic, trail, crmLine }: { topic: string | null; trail: string; crmLine: string }
): Promise<boolean> {
  if (!env.RESEND_API_KEY) return false;
  const { name, email, phone, company, message, country } = lead;
  const resendResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: siteSender("StarTech Website", "website"),
      to: ["rr.startech.innovation@gmail.com"],
      reply_to: email,
      subject: `${topic ?? "New Contact"}: ${escapeHtml(name).slice(0, 100)}`,
      html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          ${company ? `<p><strong>Company:</strong> ${escapeHtml(company)}</p>` : ""}
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          ${phone ? `<p><strong>Phone:</strong> ${escapeHtml(phone)}</p>` : ""}
          ${country ? `<p><strong>Country:</strong> ${escapeHtml(country)}</p>` : ""}
          <p><strong>Message:</strong></p>
          <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
          ${trail ? `<p>${escapeHtml(trail).replace(/\n/g, "<br>")}</p>` : ""}
          <hr>
          <p><small>Sent from StarTech Innovation website. ${crmLine}</small></p>
        `,
      text: `Name: ${escapeHtml(name)}\n${company ? `Company: ${escapeHtml(company)}\n` : ""}Email: ${escapeHtml(email)}\n${phone ? `Phone: ${escapeHtml(phone)}\n` : ""}${country ? `Country: ${escapeHtml(country)}\n` : ""}Message:\n${escapeHtml(message)}\n${trail ? `\n${escapeHtml(trail)}\n` : ""}\n${crmLine}`,
    }),
  });
  if (!resendResponse.ok) console.error("Resend error:", resendResponse.status);
  return resendResponse.ok;
}

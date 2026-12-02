import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Contact form leads are emailed through Resend (https://resend.com).
// Required env var:  RESEND_API_KEY
// Optional env vars: LEAD_TO_EMAIL   (inbox that receives leads)
//                    LEAD_FROM_EMAIL (verified sender, e.g. "Bill Arena <leads@yourdomain.com>")
const RESEND_URL = "https://api.resend.com/emails";
const DEFAULT_TO = "shehryar.bill.07@gmail.com";
const DEFAULT_FROM = "Bill Arena <onboarding@resend.dev>";

const leadSchema = z.object({
  name: z.string().trim().min(2).max(100),
  practice: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(7).max(30),
  service: z.string().min(1).max(200),
  message: z.string().trim().max(1000).optional(),
});

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const sendLead = createServerFn({ method: "POST" })
  .inputValidator((input) => leadSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env["RESEND_API_KEY"];
    if (!apiKey) {
      console.error("RESEND_API_KEY is not configured");
      return { ok: false, error: "not_configured" };
    }
    const to = process.env["LEAD_TO_EMAIL"] || DEFAULT_TO;
    const from = process.env["LEAD_FROM_EMAIL"] || DEFAULT_FROM;

    const rows: [string, string][] = [
      ["Name", data.name],
      ["Practice", data.practice],
      ["Email", data.email],
      ["Phone", data.phone],
      ["Service", data.service],
      ["Message", data.message || "—"],
    ];
    const html = `<h2>New consultation request</h2><table cellpadding="6" style="border-collapse:collapse">${rows
      .map(
        ([k, v]) =>
          `<tr><td style="border:1px solid #ddd"><strong>${k}</strong></td><td style="border:1px solid #ddd;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
      )
      .join("")}</table>`;
    const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");

    try {
      const res = await fetch(RESEND_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: data.email,
          subject: `New consultation request — ${data.practice}`,
          html,
          text,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) {
        const body = await res.text();
        console.error(`Resend send failed [${res.status}]: ${body}`);
        return { ok: false, error: `resend_${res.status}` };
      }
      return { ok: true };
    } catch (err) {
      console.error("Resend send threw", err);
      return { ok: false, error: "network" };
    }
  });

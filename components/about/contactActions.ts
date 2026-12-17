"use server";

import { headers } from "next/headers";
import { getSmtpConfig } from "@/config";
import { sendMail } from "../../utils/mailer";

export interface IContactForm {
  name: string;
  subject: string;
  email: string;
  message: string;
  website?: string;
}

export interface ContactResult {
  ok: boolean;
  error?: string;
}

const ALLOWED_SUBJECTS = new Set([
  "enquiry",
  "suggestion",
  "collaboration",
  "hire",
  "social",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateLimitMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (rateLimitMap.size > 500) {
    for (const [key, timestamps] of rateLimitMap.entries()) {
      const fresh = timestamps.filter((t) => now - t < RATE_WINDOW_MS);
      if (fresh.length === 0) rateLimitMap.delete(key);
      else rateLimitMap.set(key, fresh);
    }
  }
  const recent = (rateLimitMap.get(ip) ?? []).filter(
    (t) => now - t < RATE_WINDOW_MS,
  );
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateLimitMap.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateLimitMap.set(ip, recent);
  return false;
}

export async function sendMailContactEmail(
  data: IContactForm,
): Promise<ContactResult> {
  try {
    // Honeypot trap: silently accept bot submissions without invoking SMTP.
    if (data.website && data.website.trim().length > 0) {
      return { ok: true };
    }

    const name = data.name?.trim() ?? "";
    const email = data.email?.trim() ?? "";
    const subject = data.subject?.trim() ?? "";
    const message = data.message?.trim() ?? "";

    if (!name || name.length > 120) {
      return { ok: false, error: "Please enter a valid name (1–120 characters)." };
    }
    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (!ALLOWED_SUBJECTS.has(subject)) {
      return { ok: false, error: "Please select a valid subject." };
    }
    if (message.length < 5 || message.length > 5000) {
      return {
        ok: false,
        error: "Please enter a message between 5 and 5,000 characters.",
      };
    }

    const hdrs = await headers();
    const forwardedFor = hdrs.get("x-forwarded-for");
    const ip =
      forwardedFor?.split(",")[0]?.trim() ||
      hdrs.get("x-real-ip")?.trim() ||
      "unknown";

    if (isRateLimited(ip)) {
      return {
        ok: false,
        error: "Too many messages sent recently. Please try again in a few minutes.",
      };
    }

    const smtp = getSmtpConfig();
    const sent = await sendMail(
      smtp.to,
      `New Contact Form: ${name}`,
      `From: ${email}\n\nName: ${name}\n\nSubject: ${subject}\n\nMessage: ${message}`,
      { name, email, subject, message },
    );

    if (!sent) {
      return {
        ok: false,
        error: "Could not deliver your message right now. Please email me directly.",
      };
    }

    return { ok: true };
  } catch (error) {
    console.error("Error sending contact form email:", error);
    return {
      ok: false,
      error: "Could not deliver your message right now. Please email me directly.",
    };
  }
}

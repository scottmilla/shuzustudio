"use server";

import { headers } from "next/headers";
import nodemailer from "nodemailer";
import { contactFields, type ContactField, type ContactState } from "@/lib/contact";

/** best effort: each server instance remembers recent senders, to slow down a script hammering the form */
const recent = new Map<string, number[]>();
const WINDOW = 10 * 60_000;
const MAX_PER_WINDOW = 5;

function tooMany(who: string) {
  const now = Date.now();
  if (recent.size > 1000) recent.clear();
  const hits = (recent.get(who) ?? []).filter((t) => now - t < WINDOW);
  recent.set(who, [...hits, now]);
  return hits.length >= MAX_PER_WINDOW;
}

function transport() {
  // CONTACT_SMTP_URL is for local testing; normally mail goes out through Gmail
  if (process.env.CONTACT_SMTP_URL) return nodemailer.createTransport(process.env.CONTACT_SMTP_URL);
  const { GMAIL_USER: user, GMAIL_APP_PASSWORD } = process.env;
  const pass = GMAIL_APP_PASSWORD?.replace(/\s/g, ""); // Google shows it in groups of four
  if (!user || !pass) return null;
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  const values = {} as Record<ContactField, string>;
  const errors: ContactState["errors"] = {};

  for (const [field, rule] of Object.entries(contactFields) as [ContactField, (typeof contactFields)[ContactField]][]) {
    const raw = form.get(field);
    let value = typeof raw === "string" ? raw.trim() : "";
    // only the message may span lines; the rest end up in mail headers
    if (field !== "message") value = value.replace(/[\r\n\t]+/g, " ");
    values[field] = value.slice(0, rule.max);
    if (rule.required && !value) errors[field] = rule.missing;
    else if (value.length > rule.max) errors[field] = `Please keep this under ${rule.max} characters.`;
  }
  if (!errors.email && !/^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]{2,}$/.test(values.email)) {
    errors.email = "That email address doesn't look right.";
  }
  if (Object.keys(errors).length) return { status: "invalid", errors, values };

  // people never see this field; bots fill it in. Pretend it worked.
  if (form.get("website")) return { status: "sent" };

  const head = await headers();
  const who = head.get("x-real-ip") ?? head.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (tooMany(who)) return { status: "failed", message: "That's a lot of messages. Please try again in a few minutes.", values };

  const to = process.env.CONTACT_TO || process.env.GMAIL_USER;
  const mail = transport();
  const sorry = "Sorry, your message couldn't be sent just now. Please try again later.";
  if (!mail || !to) {
    console.error("Contact form: GMAIL_USER and GMAIL_APP_PASSWORD are not set. See README.");
    return { status: "failed", message: sorry, values };
  }

  try {
    await mail.sendMail({
      from: { name: "Studio Shuzu website", address: process.env.GMAIL_USER || to },
      to,
      replyTo: { name: values.name, address: values.email },
      subject: `Website message from ${values.name}`,
      text: `Name: ${values.name}\nEmail: ${values.email}\nPhone: ${values.phone || "not given"}\n\n${values.message}\n`,
    });
    return { status: "sent" };
  } catch (e) {
    // the reason only: never log what the visitor wrote
    const err = e as { code?: string; responseCode?: number };
    console.error("Contact form: sending failed", err.code, err.responseCode);
    return { status: "failed", message: sorry, values };
  }
}

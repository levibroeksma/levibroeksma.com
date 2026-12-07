import { defaultLocale, isLocale, localizedPath, type Locale } from "@i18n";
import type { Env } from "./types";

export const contactPath = "/api/contact";

const turnstileVerifyUrl = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export const limits = { name: 100, email: 254, message: 5000 } as const;

/** Result of a contact form post. The form script shows a message for each one. */
export type ContactStatus = "sent" | "invalid" | "blocked" | "limited" | "failed";

const statusCodes: Record<ContactStatus, number> = {
  sent: 200,
  invalid: 400,
  blocked: 403,
  limited: 429,
  failed: 502,
};

/**
 * A contact message that passed validation.
 * @property locale - Language of the page that sent it.
 */
export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  locale: Locale;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** Reads and checks the form fields. Returns `undefined` when a field is missing or too long. */
export function parseContactForm(form: FormData): ContactMessage | undefined {
  const name = field(form, "name").replace(/\s+/g, " ");
  const email = field(form, "email");
  const message = field(form, "message");
  const locale = field(form, "locale");
  if (!name || name.length > limits.name) return undefined;
  if (email.length > limits.email || !emailPattern.test(email)) return undefined;
  if (!message || message.length > limits.message) return undefined;
  return { name, email, message, locale: isLocale(locale) ? locale : defaultLocale };
}

/** Asks Turnstile if the token from the form is valid. */
export async function verifyTurnstile(
  token: string,
  secret: string,
  remoteIp: string | null,
): Promise<boolean> {
  if (!token || !secret) return false;
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (remoteIp) body.append("remoteip", remoteIp);
  const response = await fetch(turnstileVerifyUrl, { method: "POST", body });
  if (!response.ok) return false;
  const result: { success?: boolean } = await response.json();
  return result.success === true;
}

/** Writes the email that Levi gets. */
export function contactEmail(
  contact: ContactMessage,
  env: Pick<Env, "CONTACT_FROM" | "CONTACT_TO">,
) {
  return {
    from: { email: env.CONTACT_FROM, name: "levibroeksma.com" },
    to: env.CONTACT_TO,
    replyTo: { email: contact.email, name: contact.name },
    subject: `Contact: ${contact.name}`,
    text: [
      `Name: ${contact.name}`,
      `Email: ${contact.email}`,
      `Language: ${contact.locale}`,
      "",
      contact.message,
    ].join("\n"),
  };
}

function wantsJson(request: Request): boolean {
  return request.headers.get("Accept")?.includes("application/json") ?? false;
}

function respond(request: Request, status: ContactStatus, locale: Locale): Response {
  if (wantsJson(request)) {
    return Response.json(
      { status },
      { status: statusCodes[status], headers: { "Cache-Control": "no-store" } },
    );
  }
  const target = new URL(`${localizedPath(locale)}#contact`, request.url);
  return new Response(null, {
    status: 303,
    headers: { Location: target.toString(), "Cache-Control": "no-store" },
  });
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("Origin");
  return origin === null || origin === new URL(request.url).origin;
}

/** Handles `POST /api/contact`: validate, check Turnstile, send the email. Stores nothing. */
export async function handleContact(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }
  if (!sameOrigin(request)) return new Response(null, { status: 403 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(request, "invalid", defaultLocale);
  }
  const pageLocale = field(form, "locale");
  const locale = isLocale(pageLocale) ? pageLocale : defaultLocale;

  // Bots fill the hidden field. Tell them it worked, so they do not try again.
  if (field(form, "website")) return respond(request, "sent", locale);

  const remoteIp = request.headers.get("CF-Connecting-IP");
  const { success: allowed } = await env.CONTACT_RATE_LIMIT.limit({ key: remoteIp ?? "unknown" });
  if (!allowed) return respond(request, "limited", locale);

  const contact = parseContactForm(form);
  if (!contact) return respond(request, "invalid", locale);

  const token = field(form, "cf-turnstile-response");
  if (!(await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, remoteIp))) {
    return respond(request, "blocked", locale);
  }

  try {
    await env.CONTACT_EMAIL.send(contactEmail(contact, env));
  } catch (error) {
    console.error("Contact email not sent", error instanceof Error ? error.message : error);
    return respond(request, "failed", locale);
  }
  return respond(request, "sent", locale);
}

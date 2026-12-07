/**
 * The part of Cloudflare's `request.cf` object that the Worker reads.
 * @property country - ISO 3166-1 alpha-2 code of the visitor's country, if known.
 */
export interface RequestGeo {
  country?: string;
}

/**
 * A name and address pair for the email binding.
 * @property email - The email address.
 * @property name - The display name.
 */
export interface EmailAddress {
  email: string;
  name: string;
}

/**
 * The message that the email binding sends.
 * @property from - Sender. Must be an address on the onboarded domain.
 * @property to - Recipient. On the free plan this must be a verified destination address.
 * @property replyTo - Address that replies go to.
 * @property subject - Subject line.
 * @property text - Plain text body.
 */
export interface OutgoingEmail {
  from: EmailAddress;
  to: string;
  replyTo: EmailAddress;
  subject: string;
  text: string;
}

/** The Cloudflare `send_email` binding. */
export interface SendEmail {
  send(message: OutgoingEmail): Promise<{ messageId: string }>;
}

/** The Cloudflare rate limiting binding. */
export interface RateLimit {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/**
 * Bindings, variables and secrets of the Worker (see wrangler.jsonc).
 * @property CONTACT_EMAIL - Sends the contact form messages.
 * @property CONTACT_RATE_LIMIT - Limits contact form posts per visitor.
 * @property CONTACT_FROM - Sender address on the site's domain.
 * @property CONTACT_TO - Levi's verified destination address.
 * @property TURNSTILE_SECRET_KEY - Turnstile secret. A Worker secret, never committed.
 */
export interface Env {
  CONTACT_EMAIL: SendEmail;
  CONTACT_RATE_LIMIT: RateLimit;
  CONTACT_FROM: string;
  CONTACT_TO: string;
  TURNSTILE_SECRET_KEY: string;
}

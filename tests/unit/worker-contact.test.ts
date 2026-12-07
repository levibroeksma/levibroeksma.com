import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { contactEmail, handleContact, limits, parseContactForm } from "@worker/contact";
import type { Env, OutgoingEmail } from "@worker/types";
import { messageFor } from "@lib/contactForm";

const origin = "https://acc.levibroeksma.com";

function contactForm(fields: Record<string, string> = {}): FormData {
  const form = new FormData();
  const values = {
    name: "Ada Lovelace",
    email: "ada@example.com",
    message: "Shall we have coffee?",
    locale: "en",
    website: "",
    "cf-turnstile-response": "token",
    ...fields,
  };
  for (const [name, value] of Object.entries(values)) form.append(name, value);
  return form;
}

function post(form: FormData, headers: Record<string, string> = {}): Request {
  return new Request(`${origin}/api/contact`, {
    method: "POST",
    body: form,
    headers: { Accept: "application/json", Origin: origin, ...headers },
  });
}

function testEnv(overrides: Partial<Env> = {}) {
  const sent: OutgoingEmail[] = [];
  const env: Env = {
    CONTACT_EMAIL: {
      send: async (message) => {
        sent.push(message);
        return { messageId: "id" };
      },
    },
    CONTACT_RATE_LIMIT: { limit: async () => ({ success: true }) },
    CONTACT_FROM: "contact@levibroeksma.com",
    CONTACT_TO: "levi@example.com",
    TURNSTILE_SECRET_KEY: "secret",
    ...overrides,
  };
  return { env, sent };
}

async function statusOf(response: Response): Promise<string> {
  return ((await response.json()) as { status: string }).status;
}

describe("parseContactForm", () => {
  it("accepts a complete form and collapses whitespace in the name", () => {
    expect(parseContactForm(contactForm({ name: " Ada \r\n Lovelace " }))).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: "Shall we have coffee?",
      locale: "en",
    });
  });

  it("rejects missing, malformed or too long fields", () => {
    expect(parseContactForm(contactForm({ name: "" }))).toBeUndefined();
    expect(parseContactForm(contactForm({ email: "ada@" }))).toBeUndefined();
    expect(
      parseContactForm(contactForm({ message: "x".repeat(limits.message + 1) })),
    ).toBeUndefined();
  });

  it("falls back to Dutch for an unknown locale", () => {
    expect(parseContactForm(contactForm({ locale: "de" }))?.locale).toBe("nl");
  });
});

describe("contactEmail", () => {
  it("sends to Levi with the visitor in Reply-To", () => {
    const { env } = testEnv();
    const email = contactEmail(
      { name: "Ada", email: "ada@example.com", message: "Hi", locale: "en" },
      env,
    );
    expect(email.to).toBe("levi@example.com");
    expect(email.from.email).toBe("contact@levibroeksma.com");
    expect(email.replyTo).toEqual({ email: "ada@example.com", name: "Ada" });
    expect(email.subject).toBe("Contact: Ada");
    expect(email.text).toContain("Hi");
  });
});

describe("handleContact", () => {
  const verify = vi.fn<() => Promise<Response>>();

  beforeEach(() => {
    verify.mockResolvedValue(Response.json({ success: true }));
    vi.stubGlobal("fetch", verify);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    verify.mockReset();
  });

  it("sends a valid message", async () => {
    const { env, sent } = testEnv();
    const response = await handleContact(post(contactForm()), env);
    expect(response.status).toBe(200);
    expect(await statusOf(response)).toBe("sent");
    expect(sent).toHaveLength(1);
  });

  it("only accepts POST from the same origin", async () => {
    const { env } = testEnv();
    expect((await handleContact(new Request(`${origin}/api/contact`), env)).status).toBe(405);
    const crossSite = post(contactForm(), { Origin: "https://evil.example" });
    expect((await handleContact(crossSite, env)).status).toBe(403);
  });

  it("pretends to send when the honeypot is filled", async () => {
    const { env, sent } = testEnv();
    const response = await handleContact(post(contactForm({ website: "spam" })), env);
    expect(await statusOf(response)).toBe("sent");
    expect(sent).toHaveLength(0);
  });

  it("stops when the rate limit is reached", async () => {
    const { env, sent } = testEnv({
      CONTACT_RATE_LIMIT: { limit: async () => ({ success: false }) },
    });
    const response = await handleContact(post(contactForm()), env);
    expect(response.status).toBe(429);
    expect(sent).toHaveLength(0);
  });

  it("rejects invalid fields before it asks Turnstile", async () => {
    const { env } = testEnv();
    const response = await handleContact(post(contactForm({ email: "nope" })), env);
    expect(await statusOf(response)).toBe("invalid");
    expect(verify).not.toHaveBeenCalled();
  });

  it("blocks a failed Turnstile check", async () => {
    verify.mockResolvedValue(Response.json({ success: false }));
    const { env, sent } = testEnv();
    const response = await handleContact(post(contactForm()), env);
    expect(response.status).toBe(403);
    expect(await statusOf(response)).toBe("blocked");
    expect(sent).toHaveLength(0);
  });

  it("reports a failed send", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { env } = testEnv({
      CONTACT_EMAIL: {
        send: async () => {
          throw new Error("E_DELIVERY_FAILED");
        },
      },
    });
    const response = await handleContact(post(contactForm()), env);
    expect(response.status).toBe(502);
    expect(await statusOf(response)).toBe("failed");
  });

  it("redirects back to the form when the browser posts without JavaScript", async () => {
    const { env } = testEnv();
    const response = await handleContact(post(contactForm(), { Accept: "text/html" }), env);
    expect(response.status).toBe(303);
    expect(response.headers.get("Location")).toBe(`${origin}/en/#contact`);
  });
});

describe("messageFor", () => {
  it("asks to try again once, then points to LinkedIn", () => {
    expect(messageFor("failed", 1)).toBe("retry");
    expect(messageFor("blocked", 2)).toBe("fallback");
    expect(messageFor("sent", 0)).toBe("sent");
    expect(messageFor("invalid", 3)).toBe("invalid");
  });
});

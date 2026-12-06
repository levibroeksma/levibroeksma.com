import { loadTurnstile, type TurnstileApi } from "@lib/turnstile";
import type { ContactStatus } from "@worker/contact";

/** Message to show for each result. `fallback` points to LinkedIn. */
export type StatusMessage =
  "sending" | "verify" | "sent" | "invalid" | "limited" | "retry" | "fallback";

const tokenTimeout = 15000;

/** Picks the message for a result. After a second failure in a row, point to LinkedIn. */
export function messageFor(status: ContactStatus, failures: number): StatusMessage {
  if (status === "sent" || status === "invalid" || status === "limited") return status;
  return failures >= 2 ? "fallback" : "retry";
}

function isContactStatus(value: unknown): value is ContactStatus {
  return (
    value === "sent" ||
    value === "invalid" ||
    value === "blocked" ||
    value === "limited" ||
    value === "failed"
  );
}

/**
 * Connects the contact form to `POST /api/contact`. Turnstile loads when the visitor
 * first touches the form. The note under the button shows the result.
 */
export function initContactForm(form: HTMLFormElement): void {
  const status = form.querySelector<HTMLElement>("[data-form-status]");
  const widget = form.querySelector<HTMLElement>("[data-turnstile]");
  const submit = form.querySelector<HTMLButtonElement>("button[type=submit]");
  if (!status || !widget || !submit) return;

  let busy = false;
  let interactive = false;
  let token = "";
  let failures = 0;
  let widgetId: string | undefined;
  let turnstile: TurnstileApi | undefined;
  let waiting: ((value: string) => void) | undefined;

  const show = (message: StatusMessage) => {
    const template = form.querySelector<HTMLTemplateElement>(
      `template[data-status-message="${message}"]`,
    );
    if (template) status.replaceChildren(template.content.cloneNode(true));
  };

  const settle = (value: string) => {
    token = value;
    waiting?.(value);
    waiting = undefined;
  };

  let starting: Promise<void> | undefined;

  const render = async () => {
    try {
      turnstile = await loadTurnstile();
      widgetId = turnstile.render(widget, {
        sitekey: widget.dataset["sitekey"] ?? "",
        language: document.documentElement.lang,
        appearance: "interaction-only",
        callback: settle,
        "before-interactive-callback": () => {
          interactive = true;
          if (busy) show("verify");
        },
        "expired-callback": () => settle(""),
        "error-callback": () => settle(""),
      });
    } catch {
      turnstile = undefined;
      starting = undefined;
      settle("");
    }
  };

  const start = () => {
    starting ??= render();
    return starting;
  };

  const nextToken = (): Promise<string> => {
    if (token) return Promise.resolve(token);
    return new Promise((resolve) => {
      waiting = resolve;
      window.setTimeout(() => {
        if (!interactive) settle("");
      }, tokenTimeout);
    });
  };

  form.addEventListener("focusin", () => void start(), { once: true });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy) return;
    busy = true;
    submit.setAttribute("aria-disabled", "true");
    form.setAttribute("aria-busy", "true");
    show(interactive && !token ? "verify" : "sending");
    void start();

    let result: ContactStatus = "failed";
    const formToken = await nextToken();
    if (formToken) {
      show("sending");
      const body = new FormData(form);
      body.set("cf-turnstile-response", formToken);
      try {
        const response = await fetch(form.action, {
          method: "POST",
          body,
          headers: { Accept: "application/json" },
        });
        const data: unknown = await response.json();
        const reported = (data as { status?: unknown } | null)?.status;
        if (isContactStatus(reported)) result = reported;
      } catch {
        result = "failed";
      }
    }

    token = "";
    if (turnstile && widgetId) turnstile.reset(widgetId);
    failures = result === "failed" || result === "blocked" ? failures + 1 : 0;
    if (result === "sent") form.reset();
    show(messageFor(result, failures));
    busy = false;
    submit.removeAttribute("aria-disabled");
    form.removeAttribute("aria-busy");
  });
}

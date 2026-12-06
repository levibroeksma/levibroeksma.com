/** Cloudflare's test site key. It always passes, and works on localhost. */
export const testSiteKey = "1x00000000000000000000AA";

/** Site key of the levibroeksma.com Turnstile widget. Site keys are public. */
export const siteKey = "0x4AAAAAAGjQiRnWJ-nTfZz4";

export const turnstileScriptUrl =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/**
 * Options for `turnstile.render`. See Cloudflare's Turnstile client-side rendering docs.
 * @property appearance - `interaction-only` shows the widget only when a visitor must interact.
 * @property before-interactive-callback - Runs when the widget shows a checkbox that the visitor must tick.
 */
export interface TurnstileOptions {
  sitekey: string;
  language: string;
  appearance: "always" | "execute" | "interaction-only";
  callback: (token: string) => void;
  "before-interactive-callback": () => void;
  "expired-callback": () => void;
  "error-callback": () => void;
}

/** The part of the global `turnstile` object that the form uses. */
export interface TurnstileApi {
  render(container: HTMLElement, options: TurnstileOptions): string | undefined;
  reset(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | undefined;

/** Loads the Turnstile script once. */
export function loadTurnstile(): Promise<TurnstileApi> {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = turnstileScriptUrl;
    script.async = true;
    script.addEventListener("load", () => {
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error("Turnstile did not load"));
    });
    script.addEventListener("error", () => {
      loading = undefined;
      reject(new Error("Turnstile did not load"));
    });
    document.head.append(script);
  });
  return loading;
}

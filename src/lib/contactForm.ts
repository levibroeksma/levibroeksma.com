/**
 * Holds the contact form until its handler exists: the browser checks the fields,
 * then the note under the button shows the message from its `data-form-status` attribute.
 */
export function initContactForm(form: HTMLFormElement): void {
  const status = form.querySelector<HTMLElement>("[data-form-status]");
  const message = status?.dataset["formStatus"];
  if (!status || !message) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.textContent = message;
  });
}

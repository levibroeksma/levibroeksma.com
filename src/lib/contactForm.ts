/**
 * Holds the contact form until its handler exists: the browser checks the fields,
 * then the note under the button shows the content of the `data-form-status-message` template.
 */
export function initContactForm(form: HTMLFormElement): void {
  const status = form.querySelector<HTMLElement>("[data-form-status]");
  const message = form.querySelector<HTMLTemplateElement>("template[data-form-status-message]");
  if (!status || !message) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.replaceChildren(message.content.cloneNode(true));
  });
}

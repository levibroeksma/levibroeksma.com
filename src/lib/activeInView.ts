/**
 * Marks the item that crosses the middle of the viewport with `data-active`.
 * The first item stays active until another item reaches the middle.
 */
export function highlightInView(items: HTMLElement[]): void {
  const setActive = (active: Element) => {
    for (const item of items) item.toggleAttribute("data-active", item === active);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.find((candidate) => candidate.isIntersecting);
      if (entry) setActive(entry.target);
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  for (const item of items) observer.observe(item);
}

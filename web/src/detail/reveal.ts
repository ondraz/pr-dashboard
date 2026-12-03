/**
 * Brings an element into view and lights it up for a moment: the folded threads around it opened, scrolled to
 * the middle of the window, and the focus on its summary when it has one.
 */
export function reveal(target: HTMLElement) {
    for (let at: HTMLElement | null = target; at; at = at.parentElement) {
        if (at instanceof HTMLDetailsElement) at.open = true;
    }
    target.scrollIntoView({ block: "center" });
    target.querySelector<HTMLElement>(":scope > summary")?.focus({ preventScroll: true });
    target.classList.remove("revealed");
    void target.offsetWidth;
    target.classList.add("revealed");
}

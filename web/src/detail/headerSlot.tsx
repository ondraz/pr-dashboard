import { createContext, type ReactNode, useContext } from "react";
import { createPortal } from "react-dom";

interface HeaderSlot {
    /** The element at the end of the PR's status line, once it is drawn. */
    slot: HTMLElement | null;
    setSlot: (element: HTMLElement | null) => void;
}

export const HeaderSlotContext = createContext<HeaderSlot | null>(null);

/** Where the open tab may add to the PR's status line: the end of the line under the title. */
export function HeaderSlotTarget() {
    const context = useContext(HeaderSlotContext);
    return <span className="pr-meta-slot" ref={context?.setSlot} />;
}

/**
 * Draws `children` at the end of the PR's status line, saving the line they would take of their own,
 * or where they stand when the page has no status line to put them on.
 */
export function InHeader({ children }: { children: ReactNode }) {
    const slot = useContext(HeaderSlotContext)?.slot;
    return slot ? createPortal(children, slot) : children;
}

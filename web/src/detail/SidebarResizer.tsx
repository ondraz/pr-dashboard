import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { readStored, writeStored } from "../app/storage.ts";

const KEY = "sidebar_width";
export const SIDEBAR_DEFAULT = 340;
const MIN = 220;
const MAX = 720;
const STEP = 16;

/** At most half the window, so the description keeps the other half however wide the panel was left. */
const maxWidth = () => Math.max(MIN, Math.min(MAX, Math.floor(window.innerWidth / 2)));
const clamp = (width: number) => Math.round(Math.min(maxWidth(), Math.max(MIN, width)));

/** The side panel's width in pixels, remembered in this browser; `save` false keeps it for now only. */
export function useSidebarWidth(): [number, (width: number, save?: boolean) => void] {
    const [width, setWidth] = useState(() => {
        const stored = Number(readStored(KEY));
        return Number.isFinite(stored) && stored > 0 ? clamp(stored) : SIDEBAR_DEFAULT;
    });
    const update = useCallback((next: number, save = true) => {
        const value = clamp(next);
        setWidth(value);
        if (save) writeStored(KEY, value === SIDEBAR_DEFAULT ? null : String(value));
    }, []);
    return [width, update];
}

/**
 * The edge to drag the side panel wider or narrower by. Arrow keys move it too, and a double click
 * puts it back. The panel sits on the right, so dragging left widens it.
 */
export function SidebarResizer({
    width,
    onResize,
}: {
    width: number;
    onResize: (width: number, save?: boolean) => void;
}) {
    // A drag still going when the page goes (a step to the next PR) is ended with it.
    const ending = useRef<(() => void) | null>(null);
    useEffect(() => () => ending.current?.(), []);

    const start = (event: ReactPointerEvent<HTMLHRElement>) => {
        if (event.button !== 0) return;
        event.preventDefault();
        const handle = event.currentTarget;
        const from = event.clientX;
        let last = width;
        handle.setPointerCapture(event.pointerId);
        document.body.classList.add("is-resizing");
        // The width follows the pointer and is saved once, where the drag ends.
        const move = (moved: PointerEvent) => {
            last = width + from - moved.clientX;
            onResize(last, false);
        };
        const end = () => {
            handle.removeEventListener("pointermove", move);
            handle.removeEventListener("pointerup", end);
            handle.removeEventListener("pointercancel", end);
            document.body.classList.remove("is-resizing");
            ending.current = null;
            onResize(last);
        };
        ending.current = end;
        handle.addEventListener("pointermove", move);
        handle.addEventListener("pointerup", end);
        handle.addEventListener("pointercancel", end);
    };
    return (
        <hr
            className="sidebar-resizer"
            aria-orientation="vertical"
            aria-label="Side panel width"
            aria-valuemin={MIN}
            aria-valuemax={maxWidth()}
            aria-valuenow={width}
            title="Drag to resize the side panel; double-click to reset"
            tabIndex={0}
            onPointerDown={start}
            onDoubleClick={() => onResize(SIDEBAR_DEFAULT)}
            onKeyDown={(event) => {
                if (event.key === "ArrowLeft") onResize(width + STEP);
                else if (event.key === "ArrowRight") onResize(width - STEP);
                else if (event.key === "Home") onResize(maxWidth());
                else if (event.key === "End") onResize(MIN);
                else return;
                event.preventDefault();
            }}
        />
    );
}

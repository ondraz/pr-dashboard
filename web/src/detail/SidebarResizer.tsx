import { type PointerEvent as ReactPointerEvent, useCallback, useState } from "react";
import { readStored, writeStored } from "../app/storage.ts";

const KEY = "sidebar_width";
export const SIDEBAR_DEFAULT = 340;
const MIN = 220;
const MAX = 720;
const STEP = 16;

const clamp = (width: number) => Math.round(Math.min(MAX, Math.max(MIN, width)));

/** The side panel's width in pixels, remembered in this browser. */
export function useSidebarWidth(): [number, (width: number) => void] {
    const [width, setWidth] = useState(() => {
        const stored = Number(readStored(KEY));
        return Number.isFinite(stored) && stored > 0 ? clamp(stored) : SIDEBAR_DEFAULT;
    });
    const update = useCallback((next: number) => {
        const value = clamp(next);
        setWidth(value);
        writeStored(KEY, value === SIDEBAR_DEFAULT ? null : String(value));
    }, []);
    return [width, update];
}

/**
 * The edge to drag the side panel wider or narrower by. Arrow keys move it too, and a double click
 * puts it back. The panel sits on the right, so dragging left widens it.
 */
export function SidebarResizer({ width, onResize }: { width: number; onResize: (width: number) => void }) {
    const start = (event: ReactPointerEvent<HTMLHRElement>) => {
        if (event.button !== 0) return;
        event.preventDefault();
        const handle = event.currentTarget;
        const from = event.clientX;
        handle.setPointerCapture(event.pointerId);
        document.body.classList.add("is-resizing");
        const move = (moved: PointerEvent) => onResize(width + from - moved.clientX);
        const end = () => {
            handle.removeEventListener("pointermove", move);
            handle.removeEventListener("pointerup", end);
            handle.removeEventListener("pointercancel", end);
            document.body.classList.remove("is-resizing");
        };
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
            aria-valuemax={MAX}
            aria-valuenow={width}
            title="Drag to resize the side panel; double-click to reset"
            tabIndex={0}
            onPointerDown={start}
            onDoubleClick={() => onResize(SIDEBAR_DEFAULT)}
            onKeyDown={(event) => {
                if (event.key === "ArrowLeft") onResize(width + STEP);
                else if (event.key === "ArrowRight") onResize(width - STEP);
                else if (event.key === "Home") onResize(MAX);
                else if (event.key === "End") onResize(MIN);
                else return;
                event.preventDefault();
            }}
        />
    );
}

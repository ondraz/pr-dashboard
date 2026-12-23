import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDashboardState } from "../app/DashboardProvider.tsx";
import { loadMergeText, type MergeMessage } from "../github/manage.ts";
import { confirmLabel, type LandAction, type MergeMethod, takesMessage } from "../logic/mergeActions.ts";
import type { PrRoute } from "../logic/prRoute.ts";

const METHOD_NAME: Record<MergeMethod, string> = {
    MERGE: "Create a merge commit",
    SQUASH: "Squash and merge",
    REBASE: "Rebase and merge",
};

/** Which of the repository's methods to merge by; nothing when there is no choice. */
export function MethodSelect({
    methods,
    method,
    disabled = false,
    onPick,
}: {
    methods: readonly MergeMethod[];
    method: MergeMethod | null;
    disabled?: boolean;
    onPick: (method: MergeMethod) => void;
}) {
    if (methods.length < 2) return null;
    return (
        <select
            aria-label="Merge method"
            value={method ?? undefined}
            disabled={disabled}
            onChange={(event) => onPick(event.target.value as MergeMethod)}
        >
            {methods.map((choice) => (
                <option key={choice} value={choice}>
                    {METHOD_NAME[choice]}
                </option>
            ))}
        </select>
    );
}

/** The commit message GitHub would write, to edit before it lands; a rebase or the queue takes none. */
export function ConfirmLanding({
    route,
    action,
    method,
    withMessage = takesMessage(action, method),
    busy,
    error,
    onConfirm,
    onCancel,
}: {
    route: PrRoute;
    action: LandAction;
    method: MergeMethod | null;
    /** False leaves the commit messages to GitHub, as when several PRs land at once. */
    withMessage?: boolean;
    busy: boolean;
    error: Error | null;
    onConfirm: (message: MergeMessage | null) => void;
    onCancel: () => void;
}) {
    const { github } = useDashboardState();
    const text = useQuery({
        queryKey: ["merge-text", github?.id, route.owner, route.repo, route.number, method],
        enabled: !!github && withMessage && !!method,
        // Stays put while it is edited, but opening it again must show what later commits made of it.
        staleTime: Number.POSITIVE_INFINITY,
        gcTime: 0,
        queryFn: () => {
            if (!github || !method) throw new Error("Not signed in");
            return loadMergeText(github.client, route, method);
        },
    });
    const [edited, setEdited] = useState<MergeMessage | null>(null);
    const message = edited ?? text.data ?? null;
    const waiting = withMessage && !message;
    return (
        <form
            className="merge-confirm"
            aria-label={confirmLabel(action, method)}
            onSubmit={(event) => {
                event.preventDefault();
                if (!busy && !waiting) onConfirm(withMessage ? message : null);
            }}
        >
            {withMessage &&
                (message ? (
                    <>
                        <input
                            aria-label="Commit headline"
                            value={message.headline}
                            onChange={(event) => setEdited({ ...message, headline: event.target.value })}
                        />
                        <textarea
                            aria-label="Commit message"
                            rows={5}
                            value={message.body}
                            onChange={(event) => setEdited({ ...message, body: event.target.value })}
                        />
                    </>
                ) : text.error ? (
                    <p className="error-text">Could not read the commit message: {text.error.message}</p>
                ) : (
                    <p className="muted">Reading the commit message...</p>
                ))}
            {error && <p className="error-text">{error.message}</p>}
            <div className="composer-actions">
                <button type="button" className="step-btn" onClick={onCancel} disabled={busy}>
                    Cancel
                </button>
                <button type="submit" className="primary-btn" disabled={busy || waiting}>
                    {confirmLabel(action, method)}
                </button>
            </div>
        </form>
    );
}

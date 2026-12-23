import { useState } from "react";
import {
    disableAutoMerge,
    type Landing,
    landPullRequest,
    type ManagedPr,
    removeFromMergeQueue,
    setDraft,
    updateBranch,
} from "../github/manage.ts";
import { landLabel, type MergeMethod, mergeActions } from "../logic/mergeActions.ts";
import { ConfirmLanding, MethodSelect } from "./ConfirmLanding.tsx";
import { useOpenPr } from "./PrContext.tsx";
import { usePrWrite } from "./useWrite.ts";

/**
 * Landing the PR (merge now, auto-merge, the merge queue), taking that back, updating its branch and moving it
 * in and out of draft. Landing always asks for a confirmation first; the rest can be undone and acts at once.
 */
export function MergeActions() {
    const { route, detail } = useOpenPr();
    const { pr } = detail;
    const actions = mergeActions({
        state: pr.state,
        isDraft: pr.isDraft,
        mergeStateStatus: pr.mergeStateStatus,
        viewerCanUpdate: pr.viewerCanUpdate,
        viewerCanUpdateBranch: pr.viewerCanUpdateBranch,
        viewerCanEnableAutoMerge: pr.viewerCanEnableAutoMerge,
        viewerCanDisableAutoMerge: pr.viewerCanDisableAutoMerge,
        isMergeQueueEnabled: pr.isMergeQueueEnabled,
        autoMergeEnabled: !!pr.autoMergeRequest,
        queued: !!pr.mergeQueueEntry,
        methods: {
            merge: pr.baseRepository?.mergeCommitAllowed ?? false,
            squash: pr.baseRepository?.squashMergeAllowed ?? false,
            rebase: pr.baseRepository?.rebaseMergeAllowed ?? false,
            preferred: pr.baseRepository?.viewerDefaultMergeMethod ?? "MERGE",
        },
    });
    const managed: ManagedPr = { pullRequestId: pr.id, headOid: pr.headRefOid };
    const [picked, setPicked] = useState<MergeMethod | null>(null);
    const method = picked && actions.methods.includes(picked) ? picked : (actions.methods[0] ?? null);
    // The head the viewer saw when they asked to land the PR; a push after that makes GitHub refuse the merge.
    const [confirming, setConfirming] = useState<string | null>(null);
    const [updateMethod, setUpdateMethod] = useState<"MERGE" | "REBASE">("MERGE");

    const landing = usePrWrite((client, args: Landing & { headOid: string }) =>
        landPullRequest(client, { pullRequestId: pr.id, headOid: args.headOid }, args),
    );
    const cancel = usePrWrite((client) =>
        actions.cancel === "dequeue" ? removeFromMergeQueue(client, pr.id) : disableAutoMerge(client, pr.id),
    );
    const update = usePrWrite((client, how: "MERGE" | "REBASE") => updateBranch(client, managed, how));
    const draft = usePrWrite((client, toDraft: boolean) => setDraft(client, pr.id, toDraft));
    const error = cancel.error ?? update.error ?? draft.error ?? (confirming !== null ? null : landing.error);

    const { land: action } = actions;
    if (!action && !actions.cancel && !actions.updateBranch && !actions.readyForReview && !actions.convertToDraft) {
        return null;
    }
    return (
        <div className="merge-actions">
            {confirming !== null && action ? (
                <ConfirmLanding
                    route={route}
                    action={action}
                    method={method}
                    busy={landing.isPending}
                    error={landing.error}
                    onCancel={() => setConfirming(null)}
                    onConfirm={(message) =>
                        landing.mutate(
                            { land: action, method, message, headOid: confirming },
                            { onSuccess: () => setConfirming(null) },
                        )
                    }
                />
            ) : (
                <div className="merge-buttons">
                    {actions.readyForReview && (
                        <button
                            type="button"
                            className="primary-btn"
                            disabled={draft.isPending}
                            onClick={() => draft.mutate(false)}
                        >
                            Ready for review
                        </button>
                    )}
                    {action && (
                        <span className="merge-land">
                            <MethodSelect methods={actions.methods} method={method} onPick={setPicked} />
                            <button type="button" className="primary-btn" onClick={() => setConfirming(pr.headRefOid)}>
                                {landLabel(action, method)}
                            </button>
                        </span>
                    )}
                    {actions.cancel && (
                        <button
                            type="button"
                            className="step-btn"
                            disabled={cancel.isPending}
                            onClick={() => cancel.mutate(undefined)}
                        >
                            {actions.cancel === "dequeue" ? "Remove from queue" : "Disable auto-merge"}
                        </button>
                    )}
                    {actions.updateBranch && (
                        <span className="merge-update">
                            <select
                                aria-label="Update method"
                                value={updateMethod}
                                onChange={(event) => setUpdateMethod(event.target.value as "MERGE" | "REBASE")}
                            >
                                <option value="MERGE">Update with merge commit</option>
                                <option value="REBASE">Update with rebase</option>
                            </select>
                            <button
                                type="button"
                                className="step-btn"
                                disabled={update.isPending}
                                onClick={() => update.mutate(updateMethod)}
                            >
                                Update branch
                            </button>
                        </span>
                    )}
                    {actions.convertToDraft && (
                        <button
                            type="button"
                            className="link-btn merge-to-draft"
                            disabled={draft.isPending}
                            onClick={() => draft.mutate(true)}
                        >
                            Convert to draft
                        </button>
                    )}
                </div>
            )}
            {error && <p className="error-text">{error.message}</p>}
        </div>
    );
}

import type { ReviewDecision } from "./reviews.ts";
import type { AutoMerge, StackNode } from "./stacks.ts";
import type { MergeQueueEntry } from "./unresolved.ts";

/** The fields of one of the viewer's listed PRs that decide whether the list offers to land it. */
export interface ListedPr {
    number: number;
    isDraft: boolean;
    conflicting: boolean;
    unresolved: number;
    reviewState: ReviewDecision;
    autoMerge: AutoMerge | null;
    mergeQueue: MergeQueueEntry | null;
    stackNode: StackNode | null;
}

/** Approved with nothing left open, and not already set to land. */
export function readyToLand(pr: ListedPr): boolean {
    return (
        pr.reviewState === "APPROVED" &&
        !pr.unresolved &&
        !pr.isDraft &&
        !pr.conflicting &&
        !pr.autoMerge &&
        !pr.mergeQueue
    );
}

/**
 * Whether the PR's own row offers to land it. In a stack only the bottom PR qualifies. Any other base than the
 * default branch is left to the PR page: it may be the branch of a PR below that could not be read, and landing
 * would merge into that branch.
 */
export function landsAlone(pr: ListedPr): boolean {
    const node = pr.stackNode;
    return !!node && !node.parent && node.baseRef === node.defaultBranch && readyToLand(pr);
}

/**
 * The PRs of a GitHub stack that can land together: from the bottom up to the first that is not ready or not one
 * of the viewer's listed PRs. `openNumbers` are the stack's open PRs, bottom first.
 */
export function landingRun<P extends ListedPr>(openNumbers: readonly number[], mine: readonly P[]): P[] {
    const byNumber = new Map(mine.map((pr) => [pr.number, pr]));
    const run: P[] = [];
    for (const number of openNumbers) {
        const pr = byNumber.get(number);
        if (!pr || !readyToLand(pr)) break;
        run.push(pr);
    }
    return run;
}

/** What GitHub says of a PR at the moment the viewer asks to land it. */
export interface LivePr {
    state: string;
    isDraft: boolean;
    mergeable: string;
    unresolvedThreads: number;
    queued: boolean;
    autoMergeEnabled: boolean;
}

/** Why a PR the list showed as ready must not land after all, or null. */
export function landingProblem(pr: LivePr): string | null {
    if (pr.state !== "OPEN") return `is ${pr.state.toLowerCase()}`;
    if (pr.isDraft) return "is a draft";
    if (pr.queued) return "is already in the merge queue";
    if (pr.autoMergeEnabled) return "is already set to merge";
    if (pr.mergeable === "CONFLICTING") return "has merge conflicts";
    if (pr.unresolvedThreads) return "has unresolved comments";
    return null;
}

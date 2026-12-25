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
        // The bottom one's base is where they all land, so it has to qualify on its own.
        if (!pr || !(run.length ? readyToLand(pr) : landsAlone(pr))) break;
        run.push(pr);
    }
    return run;
}

/** What GitHub says of a PR at the moment the viewer asks to land it. */
export interface LivePr {
    number: number;
    headOid: string;
    baseRefName: string;
    defaultBranch: string | null;
    state: string;
    isDraft: boolean;
    mergeable: string;
    unresolved: number;
    approved: boolean;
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
    if (pr.unresolved) return "has unresolved comments";
    if (!pr.approved) return "is no longer approved";
    return null;
}

/**
 * Why these PRs, bottom first, must not land together after all, or null. `stackOpen` are the open PRs of the
 * GitHub stack the top one is in: landing it takes every one below along, so they must be the ones shown.
 */
export function landingRefusal(prs: readonly LivePr[], stackOpen: readonly number[] | null): string | null {
    const problems = prs.flatMap((pr, i) => {
        const moved = i === 0 && pr.baseRefName !== pr.defaultBranch ? `now merges into ${pr.baseRefName}` : null;
        const problem = landingProblem(pr) ?? moved;
        return problem ? [`#${pr.number} ${problem}`] : [];
    });
    if (problems.length) return `Not merged: ${problems.join(", ")}.`;
    const shown = prs.map((pr) => pr.number);
    const top = shown.at(-1) ?? 0;
    const lands = stackOpen ? stackOpen.slice(0, stackOpen.indexOf(top) + 1) : [top];
    return lands.join() === shown.join() ? null : "Not merged: the stack on GitHub is not the one the list shows.";
}

/** The PRs that got other commits since they were shown. */
export function movedSince(shown: readonly LivePr[], now: readonly LivePr[]): number[] {
    return shown.filter((pr, i) => now[i]?.headOid !== pr.headOid).map((pr) => pr.number);
}

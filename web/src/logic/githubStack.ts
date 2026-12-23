import type { Stack, StackNode } from "./stacks.ts";

/** A stack as GitHub itself keeps it, with its open PRs, bottom first. */
export interface GitHubStack {
    number: number;
    open: number[];
}

/**
 * The PRs of an inferred stack, bottom first, when GitHub could keep it as a stack: one straight line of the
 * viewer's own PRs onto the default branch, each on the branch of the one below, none from a fork.
 */
export function convertibleChain(stack: Stack, viewer: string): StackNode[] | null {
    const { ordered } = stack;
    if (ordered.length < 2) return null;
    const fits = ordered.every((node, i) => {
        const below = ordered[i - 1];
        const onto = below
            ? node.parent === below && node.baseRef === below.headRef
            : node.baseRef === node.defaultBranch;
        return (
            onto && node.author === viewer && node.headLabel === `${node.repoFullName.split("/")[0]}:${node.headRef}`
        );
    });
    return fits ? ordered : null;
}

/** What turns the chain into a GitHub stack: making one, or adding the PRs above the one GitHub has. */
export type StackConversion = { kind: "create"; prs: StackNode[] } | { kind: "add"; stack: number; prs: StackNode[] };

/**
 * `existing` is the GitHub stack of the chain's bottom PR. GitHub only appends to the top, so a stack that is
 * not the lower part of the chain is left alone, as is one that already holds all of it.
 */
export function stackConversion(chain: StackNode[], existing: GitHubStack | null): StackConversion | null {
    if (!existing) return { kind: "create", prs: chain };
    const { open, number } = existing;
    const lowerPart = open.length < chain.length && open.every((member, i) => chain[i]?.number === member);
    return lowerPart ? { kind: "add", stack: number, prs: chain.slice(open.length) } : null;
}

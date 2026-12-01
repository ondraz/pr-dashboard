import type { PrRoute } from "../logic/prRoute.ts";
import { buildStackIndex, type PullDetail, type StackNode } from "../logic/stacks.ts";
import type { GitHubClient } from "./client.ts";
import { splitRepo } from "./repos.ts";
import { fetchStackParents } from "./stackParents.ts";

const HOP_CAP = 5;

/**
 * The PR whose head is `label` (`owner:branch`) in `repoFullName`: the open one, else the latest closed
 * one, which the stack steps through to what it sat on, or null. Asking for both costs no more than
 * asking for the open one.
 */
export async function fetchPrByHead(
    client: GitHubClient,
    repoFullName: string,
    label: string,
): Promise<PullDetail | null> {
    const { owner, repo } = splitRepo(repoFullName);
    const { data } = await client.request("GET /repos/{owner}/{repo}/pulls", {
        owner,
        repo,
        state: "all",
        head: label,
        per_page: 10,
    });
    return data.find((pr) => pr.state === "open") ?? data[0] ?? null;
}

// Closed PRs on one branch the walk up steps through, the latest first.
const CLOSED_PER_BRANCH = 3;

/**
 * The open PRs on `branch`, and the few latest closed without merging, which the walk up steps through
 * to the open PRs on theirs: an abandoned step in a stack. A merged PR is left out, since a long-lived
 * branch has had hundreds merged into it and following each would cost a request.
 */
async function fetchPrsOnBase(client: GitHubClient, repoFullName: string, branch: string): Promise<PullDetail[]> {
    const { owner, repo } = splitRepo(repoFullName);
    const { data } = await client.request("GET /repos/{owner}/{repo}/pulls", {
        owner,
        repo,
        state: "all",
        base: branch,
        per_page: 100,
    });
    const open = data.filter((pr) => pr.state === "open");
    const abandoned = data.filter((pr) => pr.state !== "open" && !pr.merged_at).slice(0, CLOSED_PER_BRANCH);
    return [...open, ...abandoned];
}

/**
 * The stack a PR sits in, bottom first: the open PRs below it down to the base branch, anyone's,
 * and the ones stacked on top of it, up to five levels each way. Empty for a PR on its own.
 */
export async function loadStack(client: GitHubClient, route: PrRoute): Promise<StackNode[]> {
    const repoFullName = `${route.owner}/${route.repo}`;
    const { data: pr } = await client.request("GET /repos/{owner}/{repo}/pulls/{pull_number}", {
        owner: route.owner,
        repo: route.repo,
        pull_number: route.number,
    });
    const below = await fetchStackParents(repoFullName, [pr], (repo, label) => fetchPrByHead(client, repo, label));

    // Only a branch of this repository can be the base of another PR in it.
    const ownBranch = (candidate: PullDetail) => candidate.head?.repo?.full_name === repoFullName;
    const known = new Set([pr.number, ...below.map((candidate) => candidate.number)]);
    const above: PullDetail[] = [];
    let frontier: PullDetail[] = ownBranch(pr) ? [pr] : [];
    for (let hop = 0; hop < HOP_CAP && frontier.length; hop++) {
        const found = await Promise.all(
            frontier.map((parent) => fetchPrsOnBase(client, repoFullName, parent.head?.ref ?? "")),
        );
        frontier = found.flat().filter((candidate) => !known.has(candidate.number));
        for (const candidate of frontier) known.add(candidate.number);
        above.push(...frontier);
        frontier = frontier.filter(ownBranch);
    }

    // The PR on the page keeps its place even when it is closed or merged itself.
    const node = buildStackIndex([{ ...pr, state: "open" }, ...below, ...above], repoFullName).get(pr.number);
    return node?.stack && node.stack.size > 1 ? node.stack.ordered : [];
}

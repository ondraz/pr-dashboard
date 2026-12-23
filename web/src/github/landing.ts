import type { LivePr } from "../logic/landing.ts";
import type { MergeActionInput, MergeMethod } from "../logic/mergeActions.ts";
import type { PrRoute } from "../logic/prRoute.ts";
import { type GitHubClient, graphql as runGraphql, writeError } from "./client.ts";
import { graphql } from "./gql/index.ts";
import type { MergeMessage } from "./manage.ts";
import { PullRequestNotFound } from "./pullRequest.ts";

export const landingStateQuery = graphql(`
    query LandingState($owner: String!, $name: String!, $number: Int!) {
        repository(owner: $owner, name: $name) {
            pullRequest(number: $number) {
                id
                number
                title
                state
                isDraft
                baseRefName
                headRefOid
                mergeable
                mergeStateStatus
                mergeQueueEntry {
                    position
                }
                autoMergeRequest {
                    mergeMethod
                }
                reviewThreads(first: 100) {
                    nodes {
                        isResolved
                    }
                }
                ...PullRequestManageFields
            }
        }
    }
`);

/** A listed PR read again when the viewer asks to land it: the list may be behind and lacks the merge state. */
export interface LandingState extends LivePr {
    route: PrRoute;
    pullRequestId: string;
    title: string;
    baseRefName: string;
    headOid: string;
    actionInput: MergeActionInput;
}

export async function loadLandingState(client: GitHubClient, route: PrRoute): Promise<LandingState> {
    const { data } = await runGraphql(client, landingStateQuery, {
        owner: route.owner,
        name: route.repo,
        number: route.number,
    });
    const pr = data.repository?.pullRequest;
    if (!pr) throw new PullRequestNotFound(route);
    const queued = !!pr.mergeQueueEntry;
    const autoMergeEnabled = !!pr.autoMergeRequest;
    return {
        route,
        pullRequestId: pr.id,
        title: pr.title,
        baseRefName: pr.baseRefName,
        headOid: pr.headRefOid,
        state: pr.state,
        isDraft: pr.isDraft,
        mergeable: pr.mergeable,
        unresolvedThreads: (pr.reviewThreads.nodes ?? []).filter((thread) => thread && !thread.isResolved).length,
        queued,
        autoMergeEnabled,
        actionInput: {
            state: pr.state,
            isDraft: pr.isDraft,
            mergeStateStatus: pr.mergeStateStatus,
            viewerCanUpdate: pr.viewerCanUpdate,
            viewerCanUpdateBranch: pr.viewerCanUpdateBranch,
            viewerCanEnableAutoMerge: pr.viewerCanEnableAutoMerge,
            viewerCanDisableAutoMerge: pr.viewerCanDisableAutoMerge,
            isMergeQueueEnabled: pr.isMergeQueueEnabled,
            autoMergeEnabled,
            queued,
            methods: {
                merge: pr.baseRepository?.mergeCommitAllowed ?? false,
                squash: pr.baseRepository?.squashMergeAllowed ?? false,
                rebase: pr.baseRepository?.rebaseMergeAllowed ?? false,
                preferred: pr.baseRepository?.viewerDefaultMergeMethod ?? "MERGE",
            },
        },
    };
}

/** The open PRs of the GitHub stack the PR is in, bottom first; null when GitHub has no such stack. */
export async function loadGitHubStack(client: GitHubClient, route: PrRoute): Promise<number[] | null> {
    const { data } = await client.request("GET /repos/{owner}/{repo}/stacks", {
        owner: route.owner,
        repo: route.repo,
        pull_request: route.number,
    });
    const stack = data.find((candidate) => candidate.open);
    return stack ? stack.pull_requests.filter((pr) => pr.state === "open").map((pr) => pr.number) : null;
}

export type StackLanding = "merged" | "enqueued" | "pending";

export interface StackLandingRequest {
    /** The head the viewer confirmed; GitHub cancels the merge if the branch moved since. */
    headOid: string;
    action: "merge" | "enqueue";
    method: MergeMethod | null;
    message: MergeMessage | null;
}

const POLL_MS = 1500;
// About a minute; past that GitHub carries on by itself and the list shows the outcome.
const POLL_LIMIT = 40;

const REST_METHOD = { MERGE: "merge", SQUASH: "squash", REBASE: "rebase" } as const;

/**
 * Lands a PR of a stack together with every open PR below it, which only GitHub's background merge does. GitHub
 * checks the branch rules after it accepted the request, so the outcome has to be asked for.
 */
export async function landStack(
    client: GitHubClient,
    route: PrRoute,
    { headOid, action, method, message }: StackLandingRequest,
    pollMs = POLL_MS,
): Promise<StackLanding> {
    const target = { owner: route.owner, repo: route.repo, pull_number: route.number };
    try {
        const { data: accepted } = await client.request(
            "PUT /repos/{owner}/{repo}/pulls/{pull_number}/merge-async",
            action === "enqueue"
                ? { ...target, sha: headOid, merge_action: "merge_queue" }
                : {
                      ...target,
                      sha: headOid,
                      merge_action: "direct_merge",
                      merge_method: REST_METHOD[method ?? "MERGE"],
                      ...(message && method !== "REBASE"
                          ? { commit_title: message.headline.trim() || undefined, commit_message: message.body }
                          : {}),
                  },
        );
        const uuid = "uuid" in accepted.details ? accepted.details.uuid : null;
        let result: { status: string; details: { message: string } } = accepted;
        for (let poll = 0; result.status === "pending" && uuid && poll < POLL_LIMIT; poll++) {
            await new Promise((resolve) => setTimeout(resolve, pollMs));
            const { data } = await client.request("GET /repos/{owner}/{repo}/pulls/{pull_number}/merge-async/{uuid}", {
                ...target,
                uuid,
            });
            result = data;
        }
        if (result.status === "failed") throw new Error(result.details.message || "GitHub could not merge this");
        return result.status === "merged" || result.status === "enqueued" ? result.status : "pending";
    } catch (error) {
        throw writeError(error);
    }
}

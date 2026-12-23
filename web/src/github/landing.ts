import type { LivePr } from "../logic/landing.ts";
import type { MergeActionInput, MergeMethod } from "../logic/mergeActions.ts";
import type { PrRoute } from "../logic/prRoute.ts";
import { reviewDecision } from "../logic/reviews.ts";
import { unresolvedSummary } from "../logic/unresolved.ts";
import { type GitHubClient, isErrorWithResponse, graphql as runGraphql, writeError } from "./client.ts";
import { loadGitHubStack } from "./githubStack.ts";
import { graphql } from "./gql/index.ts";
import type { MergeMessage } from "./manage.ts";
import { fetchOutstandingWork } from "./outstanding.ts";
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
                baseRepository {
                    defaultBranchRef {
                        name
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
    actionInput: MergeActionInput;
}

export interface LandingSnapshot {
    /** Bottom first. */
    prs: LandingState[];
    /** The open PRs of the GitHub stack the top one is in; null when it is in none. */
    stackOpen: number[] | null;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function readPr(client: GitHubClient, route: PrRoute) {
    const { data } = await runGraphql(client, landingStateQuery, {
        owner: route.owner,
        name: route.repo,
        number: route.number,
    });
    const pr = data.repository?.pullRequest;
    if (!pr) throw new PullRequestNotFound(route);
    return pr;
}

/** Everything that decides whether these PRs of one repository, bottom first, land together, as it is now. */
export async function loadLanding(client: GitHubClient, routes: readonly PrRoute[]): Promise<LandingSnapshot> {
    const top = routes.at(-1);
    if (!top) throw new Error("Nothing to merge");
    const repoFullName = `${top.owner}/${top.repo}`;
    const refs = routes.map(({ number }) => ({ repoFullName, number }));
    const [read, work, stack] = await Promise.all([
        Promise.all(routes.map((route) => readPr(client, route))),
        // Read as for the list, so that both agree on what is unresolved and approved.
        fetchOutstandingWork(client, refs),
        loadGitHubStack(client, top),
    ]);
    const prs = routes.map((route, i): LandingState => {
        const pr = read[i];
        const owed = work.get(`${repoFullName}#${route.number}`);
        if (!pr || !owed) throw new PullRequestNotFound(route);
        const queued = !!pr.mergeQueueEntry;
        const autoMergeEnabled = !!pr.autoMergeRequest;
        return {
            route,
            pullRequestId: pr.id,
            number: route.number,
            title: pr.title,
            baseRefName: pr.baseRefName,
            defaultBranch: pr.baseRepository?.defaultBranchRef?.name ?? null,
            headOid: pr.headRefOid,
            state: pr.state,
            isDraft: pr.isDraft,
            mergeable: pr.mergeable,
            unresolved: unresolvedSummary(owed).unresolved,
            approved: reviewDecision(owed.verdicts) === "APPROVED",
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
    });
    return { prs, stackOpen: stack?.open ?? null };
}

const POLL_MS = 1500;
// About a minute; past that GitHub carries on by itself.
const POLL_LIMIT = 40;
const UNKNOWN_READS = 5;

/** `loadLanding`, asked again while GitHub still works out whether the PRs can merge, which takes it seconds. */
export async function loadSettledLanding(
    client: GitHubClient,
    routes: readonly PrRoute[],
    pollMs = POLL_MS,
): Promise<LandingSnapshot> {
    for (let reads = 1; ; reads++) {
        const landing = await loadLanding(client, routes);
        const unknown = landing.prs.some(
            // It never settles for a closed PR, and the merge state counts only for the bottom one.
            (pr, i) =>
                pr.state === "OPEN" &&
                (pr.mergeable === "UNKNOWN" || (i === 0 && pr.actionInput.mergeStateStatus === "UNKNOWN")),
        );
        if (!unknown || reads >= UNKNOWN_READS) return landing;
        await sleep(pollMs);
    }
}

export type StackLanding = "merged" | "enqueued" | "pending";

export interface StackLandingRequest {
    /** The head the viewer confirmed; GitHub cancels the merge if the branch moved since. */
    headOid: string;
    action: "merge" | "enqueue";
    method: MergeMethod | null;
    message: MergeMessage | null;
}

const REST_METHOD = { MERGE: "merge", SQUASH: "squash", REBASE: "rebase" } as const;

interface MergeResult {
    status: string;
    details: { message: string; uuid?: string };
}

/** Asks for the merge. GitHub puts the reason of a refusal, and the id of a merge already under way, in `details`. */
async function requestMerge(
    client: GitHubClient,
    target: { owner: string; repo: string; pull_number: number },
    { headOid, action, method, message }: StackLandingRequest,
): Promise<MergeResult> {
    try {
        const { data } = await client.request(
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
        return data;
    } catch (error) {
        if (isErrorWithResponse(error) && (error.status === 400 || error.status === 409)) {
            const details = (error.response?.data as Partial<MergeResult> | undefined)?.details;
            if (error.status === 409 && details?.uuid) return { status: "pending", details };
            if (details?.message) throw new Error(details.message);
        }
        throw writeError(error);
    }
}

/**
 * Lands a PR of a stack together with every open PR below it, which only GitHub's background merge does. GitHub
 * checks the branch rules after it accepted the request, so the outcome has to be asked for.
 */
export async function landStack(
    client: GitHubClient,
    route: PrRoute,
    request: StackLandingRequest,
    pollMs = POLL_MS,
): Promise<StackLanding> {
    const target = { owner: route.owner, repo: route.repo, pull_number: route.number };
    let result = await requestMerge(client, target, request);
    const { uuid } = result.details;
    for (let poll = 0; result.status === "pending" && uuid && poll < POLL_LIMIT; poll++) {
        await sleep(pollMs);
        try {
            const { data } = await client.request("GET /repos/{owner}/{repo}/pulls/{pull_number}/merge-async/{uuid}", {
                ...target,
                uuid,
            });
            result = data;
        } catch {
            // GitHub has accepted the merge, so failing to ask about it does not mean that it failed.
        }
    }
    if (result.status === "failed") throw new Error(result.details.message || "GitHub could not merge this");
    return result.status === "merged" || result.status === "enqueued" ? result.status : "pending";
}

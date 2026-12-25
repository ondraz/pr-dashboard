import type { Endpoints } from "@octokit/types";
import { type FeatureKey, featureKey } from "../logic/feature.ts";
import type { ChangeFingerprint } from "../logic/fingerprint.ts";
import { createLimiter } from "../logic/limiter.ts";
import { RefreshProgress } from "../logic/progress.ts";
import { type MyReviewStanding, myReviewStanding, type ReviewDecision, reviewDecision } from "../logic/reviews.ts";
import { type AutoMerge, buildStackIndex, type StackNode } from "../logic/stacks.ts";
import { tabSearches } from "../logic/tabs.ts";
import {
    type MergeQueueEntry,
    type OutstandingWork,
    type UnresolvedSummary,
    unresolvedSummary,
} from "../logic/unresolved.ts";
import { readChangeFingerprint } from "./changeCheck.ts";
import type { GitHubClient } from "./client.ts";
import { fetchOutstandingWork } from "./outstanding.ts";
import { type PrRef, repoOfSearchHit } from "./repos.ts";
import { fetchPrByHead } from "./stack.ts";
import { type FindPrByHead, fetchStackParents } from "./stackParents.ts";

export type SearchHit = Endpoints["GET /search/issues"]["response"]["data"]["items"][number];

// REST lookups of the colleague PRs a stack sits on in flight at once, next to the GraphQL pools'
// 3 each: far under GitHub's secondary limit of 100 concurrent requests.
const PR_REQUEST_CONCURRENCY = 12;

interface ListedFields {
    repoFullName: string;
    isDraft: boolean;
}

/** One of the viewer's own open PRs. */
export type MyPr = SearchHit &
    ListedFields &
    UnresolvedSummary & {
        reviewState: ReviewDecision;
        autoMerge: AutoMerge | null;
        conflicting: boolean;
        requestedReviewers: string[];
        stackNode: StackNode | null;
        feature: FeatureKey | null;
        mergeQueue: MergeQueueEntry | null;
    };

/** A PR waiting for the viewer's review. */
export type WaitingPr = SearchHit &
    ListedFields &
    MyReviewStanding &
    UnresolvedSummary & {
        /** Where it sits among the other waiting PRs and what they are stacked on. */
        stackNode: StackNode | null;
        /** False when the viewer's threads could not be read. */
        threadsLoaded: boolean;
        myOpenThreads: number;
        myReplies: number;
    };

/** An open PR the viewer reviewed and is not asked to review again. */
export type ReviewedPr = SearchHit &
    ListedFields &
    MyReviewStanding & {
        /** Where it sits among the other reviewed PRs and what they are stacked on. */
        stackNode: StackNode | null;
    };

export interface DashboardData {
    mine: MyPr[];
    waiting: WaitingPr[];
    reviewed: ReviewedPr[];
    /** Every open PR seen while building stacks, colleagues' included. */
    repoNodes: StackNode[];
    /** The change check read as the refresh started, when one was asked for. */
    fingerprint: string | null;
}

export interface LoadOptions {
    /** Gets the status line as each phase moves. */
    onProgress?: (message: string) => void;
    /** Reads a change-check baseline alongside the refresh. */
    fingerprint?: ChangeFingerprint;
}

export async function fetchViewerLogin(client: GitHubClient): Promise<string> {
    const { data } = await client.request("GET /user");
    return data.login;
}

/** Every open PR a search finds, newest update first (GitHub caps a search at 1,000 hits). */
export function searchPullRequests(
    client: GitHubClient,
    query: string,
    onPage?: (found: number) => void,
): Promise<SearchHit[]> {
    let found = 0;
    return client.paginate(
        "GET /search/issues",
        { q: query, per_page: 100, sort: "updated", order: "desc" },
        (response) => {
            found += response.data.length;
            onPage?.(found);
            return response.data;
        },
    );
}

const refOf = (hit: SearchHit): PrRef => ({ repoFullName: repoOfSearchHit(hit), number: hit.number });
const keyOf = (pr: PrRef) => `${pr.repoFullName}#${pr.number}`;

/**
 * Everything the three tabs show. The searches run first; then the batched GraphQL reads (threads,
 * reviews, draft state and head of every listed PR, ten to a query, with the branches, reviewers and
 * auto-merge the stacks need),
 * each tab's through its own small pool. REST is left to looking up the colleague PRs a stack sits
 * on, since a request per PR is what trips GitHub's secondary limit. A PR whose batch fails drops out of its stack and shows no
 * unresolved count or review state; a failed search fails the load.
 */
export async function loadDashboard(
    client: GitHubClient,
    login: string,
    { onProgress, fingerprint }: LoadOptions = {},
): Promise<DashboardData> {
    const report = onProgress ?? (() => {});
    const baseline = fingerprint
        ? readChangeFingerprint(client, login, fingerprint).catch((error: unknown) => {
              console.warn("Live change check failed:", error);
              return null;
          })
        : Promise.resolve(null);

    const searches = tabSearches(login);
    const searching = (found: number) => report(`Searching pull requests…${found ? ` ${found}` : ""}`);
    searching(0);
    const [mineHits, requestedHits, reviewedHits] = await Promise.all([
        searchPullRequests(client, searches.mine, searching),
        searchPullRequests(client, searches.requested, searching),
        searchPullRequests(client, searches.reviewed, searching),
    ]);
    const repoNames = [...new Set(mineHits.map(repoOfSearchHit))];

    const progress = new RefreshProgress(
        [
            ["repos", "repositories", repoNames.length],
            ["comments", "comments", mineHits.length],
        ],
        report,
    );

    // Unresolved counts need only repo and number, so they run alongside the repository scan.
    const outstandingPromise = fetchOutstandingWork(client, mineHits.map(refOf), {
        details: true,
        onProgress: (done) => progress.set("comments", done),
    }).catch((error: unknown) => {
        console.warn("Failed to read unresolved review state:", error);
        progress.set("comments", mineHits.length);
        return new Map<string, OutstandingWork>();
    });
    const requestedWorkPromise = fetchOutstandingWork(client, requestedHits.map(refOf), {
        login,
        details: true,
    }).catch((error: unknown) => {
        console.warn("Failed to read review threads on requested PRs:", error);
        return null;
    });
    const reviewedWorkPromise = fetchOutstandingWork(client, reviewedHits.map(refOf), { login, details: true }).catch(
        (error: unknown) => {
            console.warn("Failed to read reviews on reviewed PRs:", error);
            return null;
        },
    );

    const limit = createLimiter(PR_REQUEST_CONCURRENCY);
    const orNull = <T>(label: string, task: () => Promise<T>): Promise<T | null> =>
        limit(task).catch((error: unknown) => {
            console.warn(`Failed to fetch ${label}:`, error);
            return null;
        });
    const findByHead: FindPrByHead = (repoFullName, label) =>
        orNull(`the PR with head ${label} in ${repoFullName}`, () => fetchPrByHead(client, repoFullName, label));

    // Where the viewer's review stands, from the batch: null work (the batch failed) gives "UNKNOWN".
    const withMyReview = (hit: SearchHit, work: Map<string, OutstandingWork> | null) => {
        const ref = refOf(hit);
        const found = work?.get(keyOf(ref));
        return {
            ...hit,
            repoFullName: ref.repoFullName,
            isDraft: found?.isDraft ?? !!hit.draft,
            ...myReviewStanding(found?.viewerReviews ?? null, login, found?.headSha ?? null),
        };
    };

    // Each repo's stacks are a list's PRs there plus the PRs they sit on, anyone's. A repo resolves
    // on its own, so its PRs move on without waiting for the slowest one.
    const stackIndexesOf = (
        hits: readonly SearchHit[],
        workPromise: Promise<Map<string, OutstandingWork> | null>,
        onRepoDone?: () => void,
    ) =>
        new Map(
            [...new Set(hits.map(repoOfSearchHit))].map((repo) => [
                repo,
                (async () => {
                    try {
                        // A search hit lacks branches, reviewers and auto-merge; the batch read them.
                        const work = await workPromise;
                        const listed = hits
                            .filter((hit) => repoOfSearchHit(hit) === repo)
                            .flatMap((hit) => work?.get(keyOf(refOf(hit)))?.detail ?? []);
                        const parents = await fetchStackParents(repo, listed, findByHead);
                        return buildStackIndex([...listed, ...parents], repo);
                    } catch (error) {
                        console.warn(`Failed to build the stack index for ${repo}:`, error);
                        return new Map<number, StackNode>();
                    } finally {
                        onRepoDone?.();
                    }
                })(),
            ]),
        );
    const stackIndexes = stackIndexesOf(mineHits, outstandingPromise, () => progress.advance("repos"));
    const waitingStackIndexes = stackIndexesOf(requestedHits, requestedWorkPromise);
    const reviewedStackIndexes = stackIndexesOf(reviewedHits, reviewedWorkPromise);

    const enriched = await Promise.all(
        mineHits.map(async (hit) => {
            const ref = refOf(hit);
            const node = (await stackIndexes.get(ref.repoFullName))?.get(hit.number) ?? null;
            return {
                ...hit,
                repoFullName: ref.repoFullName,
                isDraft: node ? node.draft : !!hit.draft,
                autoMerge: node?.autoMerge ?? null,
                conflicting: node?.conflicting ?? false,
                requestedReviewers: node?.requestedReviewers ?? [],
                stackNode: node,
                feature: node?.feature ?? featureKey(hit.title, node?.headRef ?? "", hit.body ?? ""),
            };
        }),
    );

    const indexes = await Promise.all(repoNames.map((repo) => stackIndexes.get(repo)));
    const repoNodes = indexes.flatMap((index) => (index ? [...index.values()] : []));

    const outstanding = await outstandingPromise;
    const mine: MyPr[] = enriched.map((pr) => {
        const work = outstanding.get(keyOf(pr));
        return {
            ...pr,
            reviewState: reviewDecision(work?.verdicts),
            ...unresolvedSummary(work),
            mergeQueue: work?.mergeQueue ?? null,
        };
    });

    const requestedWork = await requestedWorkPromise;
    const waiting: WaitingPr[] = await Promise.all(
        requestedHits.map(async (hit) => {
            const pr = withMyReview(hit, requestedWork);
            const work = requestedWork?.get(keyOf(pr));
            const node = (await waitingStackIndexes.get(pr.repoFullName))?.get(hit.number) ?? null;
            return {
                ...pr,
                stackNode: node,
                threadsLoaded: !!requestedWork,
                myOpenThreads: work?.mine ?? 0,
                myReplies: work?.replies ?? 0,
                ...unresolvedSummary(work),
            };
        }),
    );

    const reviewedWork = await reviewedWorkPromise;
    const reviewed: ReviewedPr[] = await Promise.all(
        reviewedHits.map(async (hit) => {
            const pr = withMyReview(hit, reviewedWork);
            const node = (await reviewedStackIndexes.get(pr.repoFullName))?.get(hit.number) ?? null;
            return { ...pr, stackNode: node };
        }),
    );

    return { mine, waiting, reviewed, repoNodes, fingerprint: await baseline };
}

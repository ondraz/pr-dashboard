import type { Endpoints } from "@octokit/types";
import { type FeatureKey, featureKey } from "../logic/feature.ts";
import type { ChangeFingerprint } from "../logic/fingerprint.ts";
import { createLimiter } from "../logic/limiter.ts";
import { RefreshProgress } from "../logic/progress.ts";
import { type MyReviewStanding, myReviewStanding, type ReviewDecision, reviewDecision } from "../logic/reviews.ts";
import { type AutoMerge, buildStackIndex, type PullDetail, type StackNode } from "../logic/stacks.ts";
import { type SearchName, tabSearches } from "../logic/tabs.ts";
import {
    type MergeQueueEntry,
    type OutstandingWork,
    type UnresolvedSummary,
    unresolvedSummary,
} from "../logic/unresolved.ts";
import { readChangeFingerprint } from "./changeCheck.ts";
import type { GitHubClient } from "./client.ts";
import { fetchOutstandingWork, type OutstandingOptions } from "./outstanding.ts";
import { type PrRef, repoOfSearchHit } from "./repos.ts";
import { fetchPrByHead } from "./stack.ts";
import { type FindPrByHead, fetchStackParents } from "./stackParents.ts";

export type SearchHit = Endpoints["GET /search/issues"]["response"]["data"]["items"][number];

// REST lookups of the colleague PRs a stack sits on in flight at once, next to the GraphQL pools'
// 3 each: far under GitHub's secondary limit of 100 concurrent requests.
const PR_REQUEST_CONCURRENCY = 12;

// Above this many changed PRs, more than one batched query reads, an update leaves it to a full load.
const MAX_UPDATED_PRS = 10;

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
export type ReviewedPr = SearchHit & ListedFields & MyReviewStanding;

/** What one search's PRs are assembled from. */
interface TabSource {
    hits: readonly SearchHit[];
    /** What the batched query read of each, by `keyOf`; null when that failed. */
    work: Map<string, OutstandingWork> | null;
    /** Per repository, the PRs its stacks sit on. The reviewed tab shows no stacks, so it has none. */
    parents: Map<string, PullDetail[]>;
}

export type DashboardSource = Record<SearchName, TabSource>;

export interface DashboardData {
    mine: MyPr[];
    waiting: WaitingPr[];
    reviewed: ReviewedPr[];
    /** Every open PR seen while building stacks, colleagues' included. */
    repoNodes: StackNode[];
    /** The change check read as the refresh started, when one was asked for. */
    fingerprint: string | null;
    /** What the lists were assembled from, for `updateDashboard` to read only some of it again. */
    source: DashboardSource;
    /** When everything was last read, as opposed to some PRs of it. */
    loadedAt: number;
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

/** A tab's PRs, without those closed or merged since: the search lists them for a while longer. */
const openHits = ({ hits, work }: TabSource) => hits.filter((hit) => !work?.get(keyOf(refOf(hit)))?.closed);

const reposOf = (hits: readonly SearchHit[]) => [...new Set(hits.map(repoOfSearchHit))];

/** What the stack index reads of a tab's open PRs in `repo`. A search hit lacks branches, reviewers and auto-merge. */
const detailsIn = (repo: string, tab: TabSource) =>
    openHits(tab)
        .filter((hit) => repoOfSearchHit(hit) === repo)
        .flatMap((hit) => tab.work?.get(keyOf(refOf(hit)))?.detail ?? []);

/** Reads the PRs a tab's stacks in `repo` sit on, anyone's; one that cannot be read is left out. */
function parentsReader(client: GitHubClient): (repo: string, tab: TabSource) => Promise<PullDetail[]> {
    const limit = createLimiter(PR_REQUEST_CONCURRENCY);
    const findByHead: FindPrByHead = (repoFullName, label) =>
        limit(() => fetchPrByHead(client, repoFullName, label)).catch((error: unknown) => {
            console.warn(`Failed to fetch the PR with head ${label} in ${repoFullName}:`, error);
            return null;
        });
    return (repo, tab) => fetchStackParents(repo, detailsIn(repo, tab), findByHead);
}

/** Each repo's stacks: a tab's PRs there plus the PRs they sit on. */
function stackIndexes(tab: TabSource): Map<string, Map<number, StackNode>> {
    return new Map(
        reposOf(openHits(tab)).map((repo) => {
            try {
                return [repo, buildStackIndex([...detailsIn(repo, tab), ...(tab.parents.get(repo) ?? [])], repo)];
            } catch (error) {
                console.warn(`Failed to build the stack index for ${repo}:`, error);
                return [repo, new Map<number, StackNode>()];
            }
        }),
    );
}

/** The three tabs' lists, from what was read of their PRs. */
function assemble(
    login: string,
    source: DashboardSource,
): Pick<DashboardData, "mine" | "waiting" | "reviewed" | "repoNodes"> {
    const mineIndexes = stackIndexes(source.mine);
    const mine = openHits(source.mine).map((hit): MyPr => {
        const ref = refOf(hit);
        const node = mineIndexes.get(ref.repoFullName)?.get(hit.number) ?? null;
        const work = source.mine.work?.get(keyOf(ref));
        return {
            ...hit,
            repoFullName: ref.repoFullName,
            isDraft: node ? node.draft : !!hit.draft,
            autoMerge: node?.autoMerge ?? null,
            conflicting: node?.conflicting ?? false,
            requestedReviewers: node?.requestedReviewers ?? [],
            stackNode: node,
            feature: node?.feature ?? featureKey(hit.title, node?.headRef ?? "", hit.body ?? ""),
            reviewState: reviewDecision(work?.verdicts),
            ...unresolvedSummary(work),
            mergeQueue: work?.mergeQueue ?? null,
        };
    });

    // Where the viewer's review stands, from the batch: no work (the batch failed) gives "UNKNOWN".
    const withMyReview = (hit: SearchHit, found: OutstandingWork | undefined) => ({
        ...hit,
        repoFullName: repoOfSearchHit(hit),
        isDraft: found?.isDraft ?? !!hit.draft,
        ...myReviewStanding(found?.viewerReviews ?? null, login, found?.headSha ?? null),
    });

    const waitingIndexes = stackIndexes(source.requested);
    const waiting = openHits(source.requested).map((hit): WaitingPr => {
        const work = source.requested.work?.get(keyOf(refOf(hit)));
        return {
            ...withMyReview(hit, work),
            stackNode: waitingIndexes.get(repoOfSearchHit(hit))?.get(hit.number) ?? null,
            threadsLoaded: !!source.requested.work,
            myOpenThreads: work?.mine ?? 0,
            myReplies: work?.replies ?? 0,
            ...unresolvedSummary(work),
        };
    });

    const reviewed = openHits(source.reviewed).map(
        (hit): ReviewedPr => withMyReview(hit, source.reviewed.work?.get(keyOf(refOf(hit)))),
    );

    return { mine, waiting, reviewed, repoNodes: [...mineIndexes.values()].flatMap((index) => [...index.values()]) };
}

/**
 * Everything the three tabs show. The searches run first; then the batched GraphQL reads (threads,
 * reviews, draft state and head of every listed PR, ten to a query, and for the viewer's own PRs
 * and the ones waiting for their review the branches, reviewers and auto-merge the stacks need),
 * each tab's through its own small pool. REST is left to looking up the colleague PRs a stack sits
 * on, since a request per PR is what trips GitHub's secondary limit. A PR whose batch fails drops out of its stack and shows no
 * unresolved count or review state; a failed search fails the load.
 */
export async function loadDashboard(
    client: GitHubClient,
    login: string,
    { onProgress, fingerprint }: LoadOptions = {},
): Promise<DashboardData> {
    const loadedAt = Date.now();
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

    const progress = new RefreshProgress(
        [
            ["repos", "repositories", reposOf(mineHits).length],
            ["comments", "comments", mineHits.length],
        ],
        report,
    );
    const readParents = parentsReader(client);

    const readTab = async (
        hits: readonly SearchHit[],
        what: string,
        options: OutstandingOptions,
        onRepoDone?: () => void,
    ): Promise<TabSource> => {
        const work = await fetchOutstandingWork(client, hits.map(refOf), options).catch((error: unknown) => {
            console.warn(`Failed to read ${what}:`, error);
            return null;
        });
        const tab: TabSource = { hits, work, parents: new Map() };
        if (!options.details) return tab;
        await Promise.all(
            reposOf(hits).map(async (repo) => {
                tab.parents.set(repo, await readParents(repo, tab));
                onRepoDone?.();
            }),
        );
        return tab;
    };
    const [mine, requested, reviewed] = await Promise.all([
        readTab(
            mineHits,
            "unresolved review state",
            { details: true, onProgress: (done) => progress.set("comments", done) },
            () => progress.advance("repos"),
        ),
        readTab(requestedHits, "review threads on requested PRs", { login, details: true }),
        readTab(reviewedHits, "reviews on reviewed PRs", { login }),
    ]);

    const source = { mine, requested, reviewed };
    return { ...assemble(login, source), source, loadedAt, fingerprint: await baseline };
}

/** `hit` with what a search would find now, as far as the lists show it. */
function refreshedHit(hit: SearchHit, { detail }: OutstandingWork): SearchHit {
    if (!detail) return hit;
    return {
        ...hit,
        title: detail.title,
        body: detail.body ?? "",
        draft: !!detail.draft,
        labels: detail.labels ?? [],
        updated_at: detail.updated_at,
    };
}

/**
 * `previous` with only the PRs with these node ids read again, along with the PRs the stacks in their
 * repositories sit on: one GraphQL query for each tab that lists one of them, and no search. Null when
 * that is not enough and everything has to be loaded: a PR `previous` does not list, one GitHub did
 * not answer for, or too many of them.
 */
export async function updateDashboard(
    client: GitHubClient,
    login: string,
    previous: DashboardData,
    ids: readonly string[],
): Promise<DashboardData | null> {
    const wanted = new Set(ids);
    if (wanted.size > MAX_UPDATED_PRS) return null;
    const tabs = Object.values(previous.source);
    const listed = new Set(tabs.flatMap((tab) => tab.hits.map((hit) => hit.node_id)));
    if (ids.some((id) => !listed.has(id))) return null;

    const readParents = parentsReader(client);
    /** The tab with its wanted PRs read again, or null when one of them, or the tab before, could not be read. */
    const updateTab = async (tab: TabSource, login: string | null, stacked: boolean): Promise<TabSource | null> => {
        const changed = tab.hits.filter((hit) => wanted.has(hit.node_id));
        if (!changed.length) return tab;
        if (!tab.work) return null;
        const read = await fetchOutstandingWork(client, changed.map(refOf), { login, details: true });
        if (changed.some((hit) => !read.get(keyOf(refOf(hit)))?.detail)) return null;

        for (const [key, { detail, headSha }] of read) {
            const before = tab.work.get(key);
            // GitHub is still working mergeability out: keep its last answer, as the change check does.
            if (detail && detail.mergeable === null && before?.headSha === headSha) {
                detail.mergeable = before.detail?.mergeable ?? null;
            }
        }

        const updated: TabSource = {
            // Newest update first, as the search orders them.
            hits: tab.hits
                .map((hit) => {
                    const work = read.get(keyOf(refOf(hit)));
                    return work ? refreshedHit(hit, work) : hit;
                })
                .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at)),
            work: new Map([...tab.work, ...read]),
            parents: new Map(tab.parents),
        };
        if (stacked) {
            await Promise.all(
                reposOf(changed).map(async (repo) => updated.parents.set(repo, await readParents(repo, updated))),
            );
        }
        return updated;
    };
    const [mine, requested, reviewed] = await Promise.all([
        updateTab(previous.source.mine, null, true),
        updateTab(previous.source.requested, login, true),
        updateTab(previous.source.reviewed, login, false),
    ]);
    if (!mine || !requested || !reviewed) return null;

    const source = { mine, requested, reviewed };
    return { ...previous, ...assemble(login, source), source };
}

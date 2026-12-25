// @vitest-environment jsdom
import type { QueryClient } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { graphql as mockGraphql } from "msw/graphql";
import { HttpResponse, http } from "msw/http";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthApi } from "../app/auth.ts";
import { batchPullRequest, pullJson, review, searchHit, thread } from "../github/testFixtures.ts";
import { renderApp } from "../testApp.tsx";

const API = "https://api.github.com";
const github = mockGraphql.link(`${API}/graphql`);

const signedIn: AuthApi = {
    token: async () => ({ status: "signed-in", accessToken: "ghu_test", expiresAt: Date.now() + 8 * 3_600_000 }),
    start: () => Promise.reject(new Error("unused")),
    poll: () => Promise.reject(new Error("unused")),
    signOut: async () => {},
};

// alice's PRs in widgets: the stack 1 <- 2 <- 3, all approved, and 4 on its own.
const NUMBERS = [1, 2, 3, 4];
let pulls: Record<number, ReturnType<typeof pullJson>>;
let approved: Set<number>;
let threads: Record<number, ReturnType<typeof thread>[]>;
let live: Record<string, unknown>;
/** Over `live`, for one PR. */
let liveOf: Record<number, Record<string, unknown>>;
let refused: boolean;
let headline: string;
let githubStack: number[] | null;
let stackRefusal: string | null;
const stackJson = (open: number[]) => ({
    number: 90,
    open: true,
    pull_requests: open.map((number) => ({ number, state: "open" })),
});
let mergeResults: Record<string, unknown>[];
const writes: Record<string, unknown>[] = [];

const pending = { status: "pending", details: { message: "Working", uuid: "u-1" } };

const server = setupServer(
    http.get(`${API}/user`, () => HttpResponse.json({ login: "alice" })),
    http.get(`${API}/search/issues`, ({ request }) => {
        const mine = !/review(ed-by|-requested):/.test(new URL(request.url).searchParams.get("q") ?? "");
        const items = mine ? NUMBERS.map((number) => searchHit("acme/widgets", number)) : [];
        return HttpResponse.json({ total_count: items.length, incomplete_results: false, items });
    }),
    http.get(`${API}/repos/acme/widgets/pulls`, () => HttpResponse.json([])),
    http.get(`${API}/repos/acme/widgets/stacks`, ({ request }) => {
        const number = Number(new URL(request.url).searchParams.get("pull_request"));
        return HttpResponse.json(githubStack?.includes(number) ? [stackJson(githubStack)] : []);
    }),
    http.post(`${API}/repos/acme/widgets/stacks`, async ({ request }) => {
        const { pull_requests } = (await request.json()) as { pull_requests: number[] };
        writes.push({ name: "create stack", pull_requests });
        if (refused) return HttpResponse.json({ message: "Resource not accessible" }, { status: 403 });
        if (stackRefusal) return HttpResponse.json({ message: stackRefusal }, { status: 422 });
        githubStack = pull_requests;
        return HttpResponse.json(stackJson(githubStack), { status: 201 });
    }),
    http.post(`${API}/repos/acme/widgets/stacks/90/add`, async ({ request }) => {
        const { pull_requests } = (await request.json()) as { pull_requests: number[] };
        writes.push({ name: "add to stack", pull_requests });
        githubStack = [...(githubStack ?? []), ...pull_requests];
        return HttpResponse.json(stackJson(githubStack));
    }),
    http.put(`${API}/repos/acme/widgets/pulls/:number/merge-async`, async ({ params, request }) => {
        writes.push({ number: Number(params.number), ...((await request.json()) as object) });
        if (refused) return HttpResponse.json({ message: "Resource not accessible" }, { status: 403 });
        return HttpResponse.json(pending, { status: 202 });
    }),
    http.get(`${API}/repos/acme/widgets/pulls/:number/merge-async/u-1`, () =>
        HttpResponse.json(mergeResults.shift() ?? pending),
    ),
    github.query("OutstandingWorkBatch", ({ variables }) => {
        const data: Record<string, unknown> = {};
        for (let n = 0; `number${n}` in variables; n++) {
            const number = Number(variables[`number${n}`]);
            const reviews = approved.has(number) ? [review("bob", "APPROVED", "sha")] : [];
            data[`pr${n}`] = {
                pullRequest: batchPullRequest(pulls[number], reviews, threads[number] ?? [], null, true),
            };
        }
        return HttpResponse.json({ data });
    }),
    github.query("LandingState", ({ variables }) =>
        HttpResponse.json({
            data: {
                repository: {
                    pullRequest: {
                        id: `PR_${variables.number}`,
                        number: variables.number,
                        title: `Change ${variables.number}`,
                        state: "OPEN",
                        isDraft: false,
                        baseRefName: "main",
                        headRefOid: `head-${variables.number}`,
                        mergeable: "MERGEABLE",
                        mergeStateStatus: "CLEAN",
                        mergeQueueEntry: null,
                        autoMergeRequest: null,
                        viewerCanUpdate: true,
                        viewerCanEditFiles: true,
                        viewerCanUpdateBranch: false,
                        viewerCanEnableAutoMerge: true,
                        viewerCanDisableAutoMerge: false,
                        viewerCanClose: true,
                        viewerCanReopen: false,
                        isMergeQueueEnabled: true,
                        baseRepository: {
                            mergeCommitAllowed: true,
                            squashMergeAllowed: true,
                            rebaseMergeAllowed: false,
                            viewerDefaultMergeMethod: "SQUASH",
                            defaultBranchRef: { name: "main" },
                        },
                        ...live,
                        ...liveOf[Number(variables.number)],
                    },
                },
            },
        }),
    ),
    github.query("PullRequestMergeText", () =>
        HttpResponse.json({
            data: {
                repository: {
                    pullRequest: { viewerMergeHeadlineText: headline, viewerMergeBodyText: "All of it" },
                },
            },
        }),
    ),
    github.mutation("EnqueuePullRequest", ({ variables }) => {
        writes.push({ name: "enqueue", ...variables });
        return HttpResponse.json({ data: { enqueuePullRequest: { mergeQueueEntry: { position: 1 } } } });
    }),
    github.mutation("EnableAutoMerge", ({ variables }) => {
        writes.push({ name: "auto-merge", ...variables });
        return HttpResponse.json({ data: { enablePullRequestAutoMerge: { pullRequest: { id: "PR_4" } } } });
    }),
);

const queryClients: QueryClient[] = [];

async function open(auth = signedIn) {
    const app = renderApp("/", { auth, fetchSessions: async () => ({ made: new Map(), reviewed: new Map() }) });
    queryClients.push(app.queryClient);
    await screen.findByRole("link", { name: "Change 4" });
}

const row = (number: number) => {
    const found = screen.getByRole("link", { name: `Change ${number}` }).closest(".pr-item");
    if (!(found instanceof HTMLElement)) throw new Error(`No row for ${number}`);
    return within(found);
};
const settled = () => waitFor(() => expect(queryClients.every((client) => client.isFetching() === 0)).toBe(true));

async function refreshList() {
    await settled();
    vi.setSystemTime(Date.now() + 60_000);
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    await settled();
}

const mergeButton = (number: number) => row(number).queryByRole("button", { name: "Merge" });

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-27T12:00:00Z"));
    vi.spyOn(console, "warn").mockImplementation(() => {});
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("refresh_interval", "0");
    pulls = {
        1: pullJson("acme/widgets", 1, "one", "main"),
        2: pullJson("acme/widgets", 2, "two", "one"),
        3: pullJson("acme/widgets", 3, "three", "two"),
        4: pullJson("acme/widgets", 4, "four", "main"),
    };
    approved = new Set(NUMBERS);
    threads = {};
    live = {};
    liveOf = {};
    refused = false;
    headline = "Change it";
    githubStack = [1, 2, 3];
    stackRefusal = null;
    mergeResults = [];
    writes.length = 0;
});
afterEach(async () => {
    await waitFor(() => expect(queryClients.every((client) => client.isFetching() === 0)).toBe(true));
    for (const client of queryClients.splice(0)) client.clear();
    cleanup();
    server.resetHandlers();
    vi.useRealTimers();
    vi.restoreAllMocks();
});
afterAll(() => server.close());

describe("merging one PR from the list", () => {
    it("adds it to the merge queue on the second click, at the head it showed", async () => {
        await open();
        fireEvent.click(row(4).getByRole("button", { name: "Merge" }));
        const confirm = await row(4).findByRole("button", { name: "Confirm add to merge queue" });
        expect(writes).toEqual([]);
        fireEvent.click(confirm);
        expect(await row(4).findByText("Queued")).toBeTruthy();
        expect(writes).toEqual([{ name: "enqueue", pullRequestId: "PR_4", expectedHeadOid: "head-4" }]);
        expect(mergeButton(4)).toBeNull();
    });

    it("offers to merge once ready while checks still run", async () => {
        live = { mergeStateStatus: "BLOCKED" };
        await open();
        fireEvent.click(row(4).getByRole("button", { name: "Merge" }));
        fireEvent.click(await row(4).findByRole("button", { name: "Confirm merge when ready" }));
        expect(await row(4).findByText("Auto-merge on")).toBeTruthy();
        // No method: the merge queue decides it.
        expect(writes).toEqual([{ name: "auto-merge", pullRequestId: "PR_4", expectedHeadOid: "head-4" }]);
    });

    it("is offered only at the bottom of a stack, and not with a comment open or without an approval", async () => {
        await open();
        expect(NUMBERS.filter((number) => mergeButton(number))).toEqual([1, 4]);
        cleanup();
        threads = { 4: [thread(false, "bob", "bob")] };
        approved = new Set([2, 3, 4]);
        await open();
        expect(NUMBERS.filter((number) => mergeButton(number))).toEqual([]);
    });

    it("does not merge when a comment came in since the list was read", async () => {
        await open();
        threads = { 4: [thread(false, "bob", "bob")] };
        fireEvent.click(row(4).getByRole("button", { name: "Merge" }));
        expect(await row(4).findByText("Not merged: #4 has unresolved comments.")).toBeTruthy();
        expect(row(4).queryByRole("button", { name: /Confirm/ })).toBeNull();
    });

    it("does not merge when the approval went or commits came in while it was open", async () => {
        await open();
        fireEvent.click(row(4).getByRole("button", { name: "Merge" }));
        const confirm = await row(4).findByRole("button", { name: "Confirm add to merge queue" });
        liveOf = { 4: { headRefOid: "pushed" } };
        fireEvent.click(confirm);
        expect(await row(4).findByText(/new commits on #4/)).toBeTruthy();
        approved = new Set();
        fireEvent.click(row(4).getByRole("button", { name: "Confirm add to merge queue" }));
        expect(await row(4).findByText("Not merged: #4 is no longer approved.")).toBeTruthy();
        expect(writes).toEqual([]);
    });

    it("merges the bottom PR of a GitHub stack as GitHub asks, with the message for the picked method", async () => {
        live = { isMergeQueueEnabled: false };
        mergeResults = [{ status: "merged", details: { message: "Merged" } }];
        await open();
        fireEvent.click(row(1).getByRole("button", { name: "Merge" }));
        fireEvent.change(await row(1).findByLabelText("Commit headline"), { target: { value: "For the squash" } });
        fireEvent.change(row(1).getByLabelText("Merge method"), { target: { value: "MERGE" } });
        const input = await row(1).findByLabelText("Commit headline");
        expect(input).toHaveProperty("value", "Change it");
        fireEvent.change(input, { target: { value: "Mine" } });
        fireEvent.click(row(1).getByRole("button", { name: "Confirm merge" }));
        expect(await row(1).findByText("Merged", {}, { timeout: 4000 })).toBeTruthy();
        expect(writes).toEqual([
            {
                number: 1,
                sha: "head-1",
                merge_action: "direct_merge",
                merge_method: "merge",
                commit_title: "Mine",
                commit_message: "All of it",
            },
        ]);
    });

    it("reads the PR and its commit message again when it is opened again", async () => {
        live = { isMergeQueueEnabled: false };
        const cancel = async () => {
            fireEvent.click(row(4).getByRole("button", { name: "Cancel" }));
            // What was read is dropped in the next task, sooner than anybody clicks again.
            await new Promise((resolve) => setTimeout(resolve));
        };
        await open();
        fireEvent.click(row(4).getByRole("button", { name: "Merge" }));
        expect(await row(4).findByDisplayValue("Change it")).toBeTruthy();
        await cancel();
        headline = "Changed since";
        fireEvent.click(row(4).getByRole("button", { name: "Merge" }));
        expect(await row(4).findByDisplayValue("Changed since")).toBeTruthy();
        await cancel();
        liveOf = { 4: { isDraft: true } };
        fireEvent.click(row(4).getByRole("button", { name: "Merge" }));
        expect(await row(4).findByText("Not merged: #4 is a draft.")).toBeTruthy();
    });

    it("is not offered to a read-only token", async () => {
        sessionStorage.setItem("gh_token", "ghp_test");
        await open({ ...signedIn, token: async () => ({ status: "signed-out", configured: true }) });
        expect(screen.queryByRole("button", { name: /^Merge/ })).toBeNull();
    });
});

describe("merging a stack from the list", () => {
    it("lands every ready PR through the top one, and leaves the stack open", async () => {
        mergeResults = [{ status: "enqueued", details: { message: "Queued" } }];
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Merge stack (3)" }));
        expect(screen.getByRole("link", { name: "Change 1" })).toBeTruthy();
        const panel = within(screen.getByRole("region", { name: "Merge stack" }));
        const confirm = await panel.findByRole("button", { name: "Confirm add to merge queue" });
        expect(panel.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
            "#1 Change 1",
            "#2 Change 2",
            "#3 Change 3",
        ]);
        fireEvent.click(confirm);
        expect(await screen.findByText("Queued", {}, { timeout: 4000 })).toBeTruthy();
        expect(writes).toEqual([{ number: 3, sha: "head-3", merge_action: "merge_queue" }]);
    });

    it("lands the ready part by the picked method and says why GitHub refused", async () => {
        approved = new Set([1, 2]);
        live = { isMergeQueueEnabled: false };
        mergeResults = [{ status: "failed", details: { message: "Required check is failing" } }];
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Merge 2 of 3" }));
        const panel = within(screen.getByRole("region", { name: "Merge stack" }));
        fireEvent.click(await panel.findByRole("button", { name: "Confirm squash and merge" }));
        expect(await panel.findByText("Required check is failing", {}, { timeout: 4000 })).toBeTruthy();
        expect(writes).toEqual([{ number: 2, sha: "head-2", merge_action: "direct_merge", merge_method: "squash" }]);
    });

    it("does not merge a stack that changed on GitHub, or with a problem higher up", async () => {
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Merge stack (3)" }));
        const panel = within(screen.getByRole("region", { name: "Merge stack" }));
        const confirm = await panel.findByRole("button", { name: "Confirm add to merge queue" });
        githubStack = [1, 5, 2, 3];
        fireEvent.click(confirm);
        expect(await panel.findByText(/the stack on GitHub is not the one the list shows/)).toBeTruthy();
        liveOf = { 2: { isDraft: true } };
        fireEvent.click(panel.getByRole("button", { name: "Confirm add to merge queue" }));
        expect(await panel.findByText("Not merged: #2 is a draft.")).toBeTruthy();
        expect(writes).toEqual([]);
    });

    it("still says why when GitHub refuses the sign-in, and then offers no merge", async () => {
        refused = true;
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Merge stack (3)" }));
        fireEvent.click(await screen.findByRole("button", { name: "Confirm add to merge queue" }));
        expect(await screen.findByText("Resource not accessible")).toBeTruthy();
        expect(screen.queryByRole("button", { name: /^Merge/ })).toBeNull();
    });

    it("follows GitHub's stack when the list is refreshed", async () => {
        await open();
        await screen.findByRole("button", { name: "Merge stack (3)" });
        githubStack = [1, 2];
        await refreshList();
        expect(await screen.findByRole("button", { name: "Merge stack (2)" })).toBeTruthy();
    });

    it("does not let its bottom PR merge meanwhile, and offers it again after it left the queue", async () => {
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Merge stack (3)" }));
        fireEvent.click(await screen.findByRole("button", { name: "Confirm add to merge queue" }));
        await waitFor(() => expect(mergeButton(1)).toHaveProperty("disabled", true));
        expect(mergeButton(4)).toHaveProperty("disabled", false);
        expect(screen.getByRole("button", { name: "Merge stack (3)" })).toHaveProperty("disabled", true);
        // The list sees it leave before the merge answers.
        approved = new Set([4]);
        await refreshList();
        expect(mergeButton(1)).toBeNull();
        mergeResults = [{ status: "enqueued", details: { message: "Queued" } }];
        await waitFor(() => expect(screen.queryByRole("region", { name: "Merge stack" })).toBeNull(), {
            timeout: 4000,
        });
        approved = new Set(NUMBERS);
        await refreshList();
        expect(await screen.findByRole("button", { name: "Merge stack (3)" })).toHaveProperty("disabled", false);
        expect(screen.queryByText("Queued")).toBeNull();
    });

    it("says that GitHub still works on it, and offers no second confirmation", async () => {
        server.use(
            http.put(`${API}/repos/acme/widgets/pulls/3/merge-async`, () =>
                HttpResponse.json({ status: "pending", details: { message: "Working" } }, { status: 202 }),
            ),
        );
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Merge stack (3)" }));
        fireEvent.click(await screen.findByRole("button", { name: "Confirm add to merge queue" }));
        expect(await screen.findByText(/GitHub is still merging/)).toBeTruthy();
        expect(screen.queryByRole("button", { name: /^Confirm/ })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.getByRole("button", { name: "Merge stack (3)" })).toHaveProperty("disabled", false);
    });

    it("waits until the bottom PR can merge", async () => {
        live = { mergeStateStatus: "BLOCKED" };
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Merge stack (3)" }));
        expect(await screen.findByText(/GitHub does not let #1 merge yet/)).toBeTruthy();
    });

    it("is not offered for a stack GitHub does not know", async () => {
        githubStack = null;
        await open();
        await waitFor(() => expect(queryClients.every((client) => client.isFetching() === 0)).toBe(true));
        expect(screen.queryByRole("button", { name: /Merge (stack|\d)/ })).toBeNull();
        expect(mergeButton(1)).toBeTruthy();
    });
});

describe("converting a stack to a GitHub stack", () => {
    const convertButton = () => screen.queryByRole("button", { name: /^(Convert|Add) to GitHub stack$/ });

    it("makes the stack on the second click, which then can merge", async () => {
        githubStack = null;
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Convert to GitHub stack" }));
        const panel = within(screen.getByRole("region", { name: "Convert to GitHub stack" }));
        expect(panel.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
            "#1 Change 1",
            "#2 Change 2",
            "#3 Change 3",
        ]);
        expect(writes).toEqual([]);
        fireEvent.click(panel.getByRole("button", { name: "Confirm convert" }));
        expect(await screen.findByRole("button", { name: "Merge stack (3)" })).toBeTruthy();
        expect(writes).toEqual([{ name: "create stack", pull_requests: [1, 2, 3] }]);
        expect(convertButton()).toBeNull();
    });

    it("adds only the PRs GitHub's stack lacks", async () => {
        githubStack = [1, 2];
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Add to GitHub stack" }));
        fireEvent.click(screen.getByRole("button", { name: "Confirm add" }));
        await waitFor(() => expect(convertButton()).toBeNull());
        expect(writes).toEqual([{ name: "add to stack", pull_requests: [3] }]);
    });

    it("takes no second conversion while one runs", async () => {
        githubStack = null;
        let answer = () => {};
        const answered = new Promise<void>((resolve) => {
            answer = resolve;
        });
        server.use(
            http.post(`${API}/repos/acme/widgets/stacks`, async () => {
                await answered;
                return HttpResponse.json(stackJson([1, 2, 3]), { status: 201 });
            }),
        );
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Convert to GitHub stack" }));
        fireEvent.click(screen.getByRole("button", { name: "Confirm convert" }));
        await waitFor(() => expect(convertButton()).toHaveProperty("disabled", true));
        answer();
        expect(await screen.findByRole("button", { name: "Merge stack (3)" })).toBeTruthy();
    });

    it("says why GitHub refused, and stays open", async () => {
        githubStack = null;
        stackRefusal = "Pull requests cannot form a valid stack";
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Convert to GitHub stack" }));
        fireEvent.click(screen.getByRole("button", { name: "Confirm convert" }));
        expect(await screen.findByText(/cannot form a valid stack/)).toBeTruthy();
        expect(screen.getByRole("button", { name: "Confirm convert" })).toBeTruthy();
    });

    it("still says why when GitHub refuses the sign-in", async () => {
        githubStack = null;
        refused = true;
        await open();
        fireEvent.click(await screen.findByRole("button", { name: "Convert to GitHub stack" }));
        fireEvent.click(screen.getByRole("button", { name: "Confirm convert" }));
        expect(await screen.findByText("Resource not accessible")).toBeTruthy();
        expect(convertButton()).toBeNull();
    });

    it("is not offered for a whole GitHub stack, a colleague's PR or a read-only token", async () => {
        await open();
        await screen.findByRole("button", { name: "Merge stack (3)" });
        expect(convertButton()).toBeNull();
        cleanup();

        githubStack = null;
        pulls[2] = pullJson("acme/widgets", 2, "two", "one", { user: { login: "bob" } });
        await open();
        await settled();
        expect(convertButton()).toBeNull();
        cleanup();

        pulls[2] = pullJson("acme/widgets", 2, "two", "one");
        sessionStorage.setItem("gh_token", "ghp_test");
        await open({ ...signedIn, token: async () => ({ status: "signed-out", configured: true }) });
        await settled();
        expect(convertButton()).toBeNull();
    });
});

import { graphql as mockGraphql } from "msw/graphql";
import { HttpResponse, http } from "msw/http";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { createGitHubClient, WriteRefused } from "./client.ts";
import { landStack, loadSettledLanding } from "./landing.ts";
import { batchPullRequest, pullJson } from "./testFixtures.ts";

const URL = "https://api.github.com/repos/acme/widgets/pulls/3/merge-async";
const pending = { status: "pending", details: { message: "Working", uuid: "u-1" } };

let request: () => Response;
let polls: (() => Response)[];
let asked: number;
const server = setupServer(
    http.put(URL, () => request()),
    http.get(`${URL}/u-1`, () => {
        asked++;
        return polls.shift()?.() ?? HttpResponse.json(pending);
    }),
);

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
beforeEach(() => {
    request = () => HttpResponse.json(pending, { status: 202 });
    polls = [];
    asked = 0;
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const run = () =>
    landStack(
        createGitHubClient({ token: "t" }),
        { owner: "acme", repo: "widgets", number: 3 },
        { headOid: "head-3", action: "merge", method: "SQUASH", message: null },
        0,
    );
const merged = () => HttpResponse.json({ status: "merged", details: { message: "Merged", sha: "abc" } });

it("takes an answer given at once", async () => {
    request = merged;
    expect(await run()).toBe("merged");
    expect(asked).toBe(0);
});

it("asks until it is merged, also past a question that fails", async () => {
    polls = [() => HttpResponse.json(pending), () => HttpResponse.json({ message: "No" }, { status: 403 }), merged];
    expect(await run()).toBe("merged");
    expect(asked).toBe(3);
});

it("leaves a merge that takes long to GitHub", async () => {
    expect(await run()).toBe("pending");
    expect(asked).toBe(40);
});

it("follows a merge that is already under way", async () => {
    request = () => HttpResponse.json(pending, { status: 409 });
    polls = [merged];
    expect(await run()).toBe("merged");
});

it("gives GitHub's reason when it turns the merge down", async () => {
    request = () => HttpResponse.json({ status: "failed", details: { message: "Head moved" } }, { status: 400 });
    await expect(run()).rejects.toThrow(/^Head moved$/);
    request = () => HttpResponse.json({ message: "Not allowed" }, { status: 403 });
    await expect(run()).rejects.toBeInstanceOf(WriteRefused);
});

/** Reads PRs 1 and 2, each time as the next of `answers`, whose last one stays. */
async function settle(answers: Record<number, Record<string, unknown>>[]) {
    let reads = 0;
    const github = mockGraphql.link("https://api.github.com/graphql");
    server.use(
        http.get("https://api.github.com/repos/acme/widgets/stacks", () => {
            reads++;
            return HttpResponse.json([]);
        }),
        github.query("OutstandingWorkBatch", () => {
            const pullRequest = batchPullRequest(pullJson("acme/widgets", 1, "one", "main"), [], [], null);
            return HttpResponse.json({ data: { pr0: { pullRequest }, pr1: { pullRequest } } });
        }),
        github.query("LandingState", ({ variables }) => {
            const answer = answers[Math.min(asked++ >> 1, answers.length - 1)];
            const pullRequest = {
                id: "PR",
                state: "OPEN",
                mergeable: "MERGEABLE",
                mergeStateStatus: "CLEAN",
                ...answer?.[Number(variables.number)],
            };
            return HttpResponse.json({ data: { repository: { pullRequest } } });
        }),
    );
    const routes = [1, 2].map((number) => ({ owner: "acme", repo: "widgets", number }));
    const { prs } = await loadSettledLanding(createGitHubClient({ token: "t" }), routes, 0);
    return { reads, states: prs.map((pr) => pr.actionInput.mergeStateStatus) };
}

it("reads again while GitHub works out whether the PRs can merge, but not for ever", async () => {
    const unknown = { mergeStateStatus: "UNKNOWN" };
    expect(await settle([{ 1: unknown }, { 2: { mergeable: "UNKNOWN" } }, {}])).toEqual({
        reads: 3,
        states: ["CLEAN", "CLEAN"],
    });
    asked = 0;
    expect(await settle([{ 1: unknown }])).toEqual({ reads: 5, states: ["UNKNOWN", "CLEAN"] });
});

it("does not wait for a merged PR, or for the merge state of an upper one", async () => {
    const unknown = { mergeable: "UNKNOWN", mergeStateStatus: "UNKNOWN" };
    expect((await settle([{ 1: { ...unknown, state: "MERGED" } }])).reads).toBe(1);
    asked = 0;
    expect((await settle([{ 2: { mergeStateStatus: "UNKNOWN" } }])).reads).toBe(1);
});

import { HttpResponse, http } from "msw/http";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { createGitHubClient, WriteRefused } from "./client.ts";
import { landStack } from "./landing.ts";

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

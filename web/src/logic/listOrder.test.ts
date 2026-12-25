import { describe, expect, it } from "vitest";
import { ALL_AUTHORS } from "./authors.ts";
import { featureKey } from "./feature.ts";
import { listOrder, neighbours } from "./listOrder.ts";
import { buildStackIndex, type StackNode } from "./stacks.ts";
import { pull } from "./testPulls.ts";

const NOW = Date.parse("2026-11-27T00:00:00Z");
const url = (repo: string, number: number) => `https://github.com/${repo}/pull/${number}`;

function mine(node: StackNode, extra: { isDraft?: boolean; updated_at?: string } = {}) {
    return {
        html_url: node.html_url,
        repoFullName: node.repoFullName,
        number: node.number,
        isDraft: false,
        updated_at: node.updated_at,
        feature: node.feature,
        stackNode: node,
        ...extra,
    };
}

function single(repo: string, number: number, title: string, updated_at: string) {
    return {
        html_url: url(repo, number),
        repoFullName: repo,
        number,
        isDraft: false,
        updated_at,
        feature: featureKey(title, `branch-${number}`, ""),
        stackNode: null,
    };
}

// widgets: the stack 1 <- 2 on bob's 9, and 3 on its own; gadgets: 21, sharing GEAR-5 with 3.
const index = buildStackIndex(
    [
        pull(9, "base", "main", { user: { login: "bob" } }),
        pull(1, "one", "base", { updated_at: "2026-11-25T00:00:00Z" }),
        pull(2, "two", "one", { updated_at: "2026-11-26T00:00:00Z" }),
        pull(3, "gear-5-three", "main", { title: "GEAR-5: three", updated_at: "2026-11-20T00:00:00Z" }),
    ],
    "acme/widgets",
);
const node = (number: number) => index.get(number) as StackNode;
const data = {
    mine: [
        mine(node(1)),
        mine(node(2)),
        mine(node(3)),
        single("acme/gadgets", 21, "GEAR-5: twenty-one", "2026-11-21T00:00:00Z"),
    ],
    waiting: [
        {
            html_url: url("acme/gadgets", 30),
            repoFullName: "acme/gadgets",
            number: 30,
            isDraft: false,
            updated_at: "2026-11-24T00:00:00Z",
            stackNode: null,
        },
        {
            html_url: url("acme/widgets", 40),
            repoFullName: "acme/widgets",
            number: 40,
            isDraft: true,
            updated_at: "2026-11-26T00:00:00Z",
            stackNode: null,
        },
    ],
    reviewed: [
        {
            html_url: url("acme/widgets", 50),
            repoFullName: "acme/widgets",
            number: 50,
            isDraft: false,
            updated_at: "2026-11-26T00:00:00Z",
            myVerdict: "APPROVED" as const,
            updatedSinceReview: false,
            stackNode: null,
        },
        {
            html_url: url("acme/widgets", 51),
            repoFullName: "acme/widgets",
            number: 51,
            isDraft: false,
            updated_at: "2026-11-25T00:00:00Z",
            myVerdict: "CHANGES_REQUESTED" as const,
            updatedSinceReview: true,
            stackNode: null,
        },
    ],
    repoNodes: [...index.values()],
};
const all = { status: "all" as const, age: "all" as const };

describe("listOrder", () => {
    it("follows the list by repo: stacks tip first, colleagues' PRs left out", () => {
        expect(listOrder(data, { tab: "mine", filters: all, grouping: "repo", authors: ALL_AUTHORS }, NOW)).toEqual([
            url("acme/widgets", 2),
            url("acme/widgets", 1),
            url("acme/widgets", 3),
            url("acme/gadgets", 21),
        ]);
    });

    it("puts cross-repo sets first when grouped by feature", () => {
        expect(listOrder(data, { tab: "mine", filters: all, grouping: "feature", authors: ALL_AUTHORS }, NOW)).toEqual([
            url("acme/gadgets", 21),
            url("acme/widgets", 3),
            url("acme/widgets", 2),
            url("acme/widgets", 1),
        ]);
    });

    it("follows the review tabs and the filters", () => {
        expect(listOrder(data, { tab: "reviews", filters: all, grouping: "repo", authors: ALL_AUTHORS }, NOW)).toEqual([
            url("acme/widgets", 40),
            url("acme/gadgets", 30),
        ]);
        expect(
            listOrder(
                data,
                { tab: "reviews", filters: { status: "open", age: "all" }, grouping: "repo", authors: ALL_AUTHORS },
                NOW,
            ),
        ).toEqual([url("acme/gadgets", 30)]);
        expect(listOrder(data, { tab: "reviewed", filters: all, grouping: "repo", authors: ALL_AUTHORS }, NOW)).toEqual(
            [url("acme/widgets", 51), url("acme/widgets", 50)],
        );
    });

    it("applies the author filter to the review tabs only", () => {
        const authored = {
            ...data,
            waiting: data.waiting.map((pr) => ({ ...pr, user: { login: pr.number === 30 ? "bob" : "carol" } })),
        };
        const view = { filters: all, grouping: "repo" as const, authors: { mode: "hide" as const, authors: ["bob"] } };
        expect(listOrder(authored, { ...view, tab: "reviews" }, NOW)).toEqual([url("acme/widgets", 40)]);
        const onlyBob = { ...view, tab: "mine" as const, authors: { mode: "only" as const, authors: ["bob"] } };
        expect(listOrder(authored, onlyBob, NOW)).toHaveLength(4);
    });
});

describe("listOrder on a stack waiting for review", () => {
    // bob's stack 60 <- 61 <- 62: the viewer is asked to review 61 and 62, so 60 is context.
    const bobs = buildStackIndex(
        [
            pull(60, "b-one", "main", { user: { login: "bob" } }),
            pull(61, "b-two", "b-one", { user: { login: "bob" }, updated_at: "2026-11-20T00:00:00Z" }),
            pull(62, "b-three", "b-two", { user: { login: "bob" }, updated_at: "2026-11-19T00:00:00Z" }),
        ],
        "acme/tools",
    );
    const waiting = (number: number, updated_at: string) => {
        const stackNode = bobs.get(number) as StackNode;
        return { ...mine(stackNode, { updated_at }), html_url: url("acme/tools", number), stackNode };
    };

    it("steps through the stack tip first, leaving out what the viewer was not asked to review", () => {
        const withStack = {
            ...data,
            waiting: [...data.waiting, waiting(61, "2026-11-20T00:00:00Z"), waiting(62, "2026-11-19T00:00:00Z")],
        };
        expect(
            listOrder(withStack, { tab: "reviews", filters: all, grouping: "repo", authors: ALL_AUTHORS }, NOW),
        ).toEqual([url("acme/widgets", 40), url("acme/gadgets", 30), url("acme/tools", 62), url("acme/tools", 61)]);
    });
});

describe("neighbours", () => {
    it("finds the PRs either side, and none past the ends or for a PR not listed", () => {
        const order = ["a", "b", "c"];
        expect(neighbours(order, "b")).toEqual({ previous: "a", next: "c" });
        expect(neighbours(order, "a")).toEqual({ previous: null, next: "b" });
        expect(neighbours(order, "z")).toEqual({ previous: null, next: null });
    });
});

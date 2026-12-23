import { describe, expect, it } from "vitest";
import { type ListedPr, type LivePr, landingProblem, landingRun, landsAlone, readyToLand } from "./landing.ts";
import { buildStackIndex, type PullDetail } from "./stacks.ts";

const side = (ref: string) => ({
    label: `acme:${ref}`,
    ref,
    repo: { full_name: "acme/widgets", default_branch: "main" },
});
const pull = (number: number, head: string, base: string): PullDetail => ({
    number,
    title: `Change ${number}`,
    html_url: `https://github.com/acme/widgets/pull/${number}`,
    updated_at: "2026-11-25T10:00:00Z",
    head: side(head),
    base: side(base),
});
const index = buildStackIndex([pull(1, "a", "main"), pull(2, "b", "a"), pull(3, "c", "b")], "acme/widgets");

const ready = (number: number, extra: Partial<ListedPr> = {}): ListedPr => ({
    number,
    isDraft: false,
    conflicting: false,
    unresolved: 0,
    reviewState: "APPROVED",
    autoMerge: null,
    mergeQueue: null,
    stackNode: index.get(number) ?? null,
    ...extra,
});

const NOT_READY: [string, Partial<ListedPr>][] = [
    ["not approved", { reviewState: "PENDING" }],
    ["with changes requested", { reviewState: "CHANGES_REQUESTED" }],
    ["with unresolved comments", { unresolved: 1 }],
    ["in draft", { isDraft: true }],
    ["in conflict", { conflicting: true }],
    ["set to auto-merge", { autoMerge: { method: "squash", enabledBy: "alice" } }],
    ["in the merge queue", { mergeQueue: { position: 1, state: "QUEUED" } }],
];

describe("readyToLand", () => {
    it("takes an approved PR with nothing open", () => expect(readyToLand(ready(1))).toBe(true));
    it.each(NOT_READY)("turns down a PR %s", (_, extra) => expect(readyToLand(ready(1, extra))).toBe(false));
});

describe("landsAlone", () => {
    it("takes only the bottom of a stack", () => {
        expect([1, 2, 3].map((number) => landsAlone(ready(number)))).toEqual([true, false, false]);
    });

    it("turns down a PR whose base is another branch, or whose place in a stack is unknown", () => {
        // The PR below it could not be read, so it looks like it stands on its own.
        const orphan = buildStackIndex([pull(2, "b", "a")], "acme/widgets").get(2) ?? null;
        expect(landsAlone(ready(2, { stackNode: orphan }))).toBe(false);
        expect(landsAlone(ready(1, { stackNode: null }))).toBe(false);
    });
});

describe("landingRun", () => {
    const numbers = (open: number[], mine: ListedPr[]) => landingRun(open, mine).map((pr) => pr.number);

    it("runs from the bottom to the first PR that is not ready", () => {
        expect(numbers([1, 2, 3], [ready(3), ready(2), ready(1)])).toEqual([1, 2, 3]);
        expect(numbers([1, 2, 3], [ready(3), ready(2, { unresolved: 2 }), ready(1)])).toEqual([1]);
        expect(numbers([1, 2], [ready(2), ready(1, { isDraft: true })])).toEqual([]);
    });

    it("stops below a PR that is not one of the viewer's", () => {
        expect(numbers([1, 9, 3], [ready(3), ready(1)])).toEqual([1]);
    });
});

describe("landingProblem", () => {
    const live: LivePr = {
        state: "OPEN",
        isDraft: false,
        mergeable: "MERGEABLE",
        unresolvedThreads: 0,
        queued: false,
        autoMergeEnabled: false,
    };

    it("finds none in a PR that is still ready", () => expect(landingProblem(live)).toBeNull());

    it.each<[Partial<LivePr>, string]>([
        [{ state: "MERGED" }, "is merged"],
        [{ isDraft: true }, "is a draft"],
        [{ queued: true }, "is already in the merge queue"],
        [{ autoMergeEnabled: true }, "is already set to merge"],
        [{ mergeable: "CONFLICTING" }, "has merge conflicts"],
        [{ unresolvedThreads: 1 }, "has unresolved comments"],
    ])("names what changed since the list was read: %o", (extra, problem) => {
        expect(landingProblem({ ...live, ...extra })).toBe(problem);
    });
});

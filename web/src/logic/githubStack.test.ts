import { describe, expect, it } from "vitest";
import { convertibleChain, stackConversion } from "./githubStack.ts";
import { buildStackIndex, type PullDetail, type Stack } from "./stacks.ts";

const side = (ref: string, owner = "acme") => ({
    label: `${owner}:${ref}`,
    ref,
    repo: { full_name: `${owner}/widgets`, default_branch: "main" },
});
const pull = (number: number, head: string, base: string, extra: Partial<PullDetail> = {}): PullDetail => ({
    number,
    title: `Change ${number}`,
    html_url: `https://github.com/acme/widgets/pull/${number}`,
    updated_at: "2026-11-25T10:00:00Z",
    user: { login: "alice" },
    head: side(head),
    base: side(base),
    ...extra,
});
const stackOf = (...pulls: PullDetail[]) => buildStackIndex(pulls, "acme/widgets").get(1)?.stack as Stack;
const chainOf = (...pulls: PullDetail[]) => convertibleChain(stackOf(...pulls), "alice")?.map((node) => node.number);

const line = [pull(1, "a", "main"), pull(2, "b", "a"), pull(3, "c", "b")];

describe("convertibleChain", () => {
    it("takes a straight line of the viewer's PRs, bottom first", () => {
        expect(chainOf(...line.toReversed())).toEqual([1, 2, 3]);
    });

    it.each<[string, PullDetail[]]>([
        ["a PR on its own", [pull(1, "a", "main")]],
        ["two PRs on the same one", [pull(1, "a", "main"), pull(2, "b", "a"), pull(3, "c", "a")]],
        ["a colleague's PR", [pull(1, "a", "main"), pull(2, "b", "a", { user: { login: "bob" } })]],
        ["a base that is not the default branch", [pull(1, "a", "release"), pull(2, "b", "a")]],
        ["a PR from a fork", [pull(1, "a", "main"), pull(2, "b", "a", { head: side("b", "alice") })]],
        // 3 still targets the branch of the closed 2, which GitHub does not take as sitting on 1.
        [
            "a closed PR in the middle",
            [pull(1, "a", "main"), pull(2, "b", "a", { state: "closed" }), pull(3, "c", "b")],
        ],
    ])("turns down %s", (_, pulls) => expect(chainOf(...pulls)).toBeUndefined());
});

describe("stackConversion", () => {
    const chain = convertibleChain(stackOf(...line), "alice") ?? [];
    const plan = (open: number[] | null) => {
        const conversion = stackConversion(chain, open && { number: 90, open });
        return conversion && { ...conversion, prs: conversion.prs.map((pr) => pr.number) };
    };

    it("makes a stack where GitHub has none", () => expect(plan(null)).toEqual({ kind: "create", prs: [1, 2, 3] }));

    it("adds the PRs above the ones GitHub has", () => {
        expect(plan([1])).toEqual({ kind: "add", stack: 90, prs: [2, 3] });
    });

    it("leaves alone a stack that is whole or made of other PRs", () => {
        expect(plan([1, 2, 3])).toBeNull();
        expect(plan([1, 3])).toBeNull();
        expect(plan([1, 9])).toBeNull();
    });
});

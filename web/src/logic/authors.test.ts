import { describe, expect, it } from "vitest";
import {
    ALL_AUTHORS,
    type AuthorFilter,
    authorCounts,
    filterAuthors,
    parseAuthorFilter,
    toggleAuthor,
    topAuthors,
} from "./authors.ts";

const by = (login: string | null) => ({ user: login ? { login } : null });
const prs = [by("bob"), by("carol"), by("bob"), by("dave"), by(null)];
const only = (...authors: string[]): AuthorFilter => ({ mode: "only", authors });
const hide = (...authors: string[]): AuthorFilter => ({ mode: "hide", authors });

describe("filterAuthors", () => {
    it("keeps everyone until someone is picked", () => {
        expect(filterAuthors(prs, ALL_AUTHORS)).toEqual(prs);
        expect(filterAuthors(prs, hide())).toEqual(prs);
    });

    it("keeps only the picked authors, or everyone but them", () => {
        expect(filterAuthors(prs, only("bob", "dave"))).toEqual([by("bob"), by("bob"), by("dave")]);
        expect(filterAuthors(prs, hide("bob"))).toEqual([by("carol"), by("dave"), by(null)]);
        expect(filterAuthors(prs, only("ghost"))).toEqual([by(null)]);
    });
});

describe("toggleAuthor", () => {
    it("adds and removes within a mode, and starts over in the other", () => {
        expect(toggleAuthor(only("bob"), "only", "carol")).toEqual(only("bob", "carol"));
        expect(toggleAuthor(only("bob", "carol"), "only", "bob")).toEqual(only("carol"));
        expect(toggleAuthor(only("bob", "carol"), "hide", "bob")).toEqual(hide("bob"));
    });
});

describe("authorCounts", () => {
    it("counts each author's PRs, most first, keeping a picked author who has none", () => {
        expect(authorCounts(prs, hide("erin"))).toEqual([
            { author: "bob", count: 2 },
            { author: "carol", count: 1 },
            { author: "dave", count: 1 },
            { author: "ghost", count: 1 },
            { author: "erin", count: 0 },
        ]);
    });
});

describe("topAuthors", () => {
    it("keeps the first eight and any picked author after them", () => {
        const counts = Array.from({ length: 11 }, (_, n) => ({ author: `dev${n}`, count: 20 - n }));
        expect(topAuthors(counts, ALL_AUTHORS)).toEqual(counts.slice(0, 8));
        expect(topAuthors(counts, only("dev9"))).toEqual([...counts.slice(0, 8), counts[9]]);
    });
});

describe("parseAuthorFilter", () => {
    it("reads back a stored filter", () => {
        expect(parseAuthorFilter(JSON.stringify(hide("bob")))).toEqual(hide("bob"));
    });

    it.each([null, "", "null", "{", '"bob"', '{"mode":"some","authors":["bob"]}', '{"mode":"only"}'])(
        "reads %j as everyone",
        (stored) => {
            expect(parseAuthorFilter(stored)).toEqual(ALL_AUTHORS);
        },
    );
});

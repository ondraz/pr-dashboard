import { validate } from "@octokit/graphql-schema";
import { graphql as mockGraphql } from "msw/graphql";
import { HttpResponse } from "msw/http";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { ChangeFingerprint } from "../logic/fingerprint.ts";
import { readChangeFingerprint } from "./changeCheck.ts";
import { createGitHubClient } from "./client.ts";
import { changeProbeQuery } from "./documents.ts";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const github = mockGraphql.link("https://api.github.com/graphql");

const hit = (id: string, mergeable?: string) => ({
    id,
    updatedAt: "2026-11-27T10:00:00Z",
    headRefOid: `${id}-sha`,
    isDraft: false,
    mergeQueueEntry: null,
    ...(mergeable ? { mergeable } : {}),
});

describe("readChangeFingerprint", () => {
    it("is valid against GitHub's schema", () => {
        expect(validate(String(changeProbeQuery)).map((error) => error.message)).toEqual([]);
    });

    it("reads each tab's search in a request of its own, all at once, and fingerprints them together", async () => {
        const asked: string[] = [];
        server.use(
            github.query("ChangeProbe", ({ variables }) => {
                const included = (["mine", "requested", "reviewed"] as const).filter(
                    (name) => variables[`with${name[0]?.toUpperCase()}${name.slice(1)}`],
                );
                asked.push(included.join(","));
                const data: Record<string, unknown> = {};
                if (variables.withMine) data.mine = { issueCount: 1, nodes: [hit("A", "CONFLICTING")] };
                if (variables.withRequested) data.requested = { issueCount: 1, nodes: [hit("B")] };
                if (variables.withReviewed) data.reviewed = { issueCount: 0, nodes: [] };
                return HttpResponse.json({ data });
            }),
        );

        const read = await readChangeFingerprint(createGitHubClient({ token: "t" }), "alice", new ChangeFingerprint());

        expect(asked.sort()).toEqual(["mine", "requested", "reviewed"]);
        expect(read).toBe(
            new ChangeFingerprint().read({
                mine: { issueCount: 1, nodes: [hit("A", "CONFLICTING")] },
                requested: { issueCount: 1, nodes: [hit("B")] },
                reviewed: { issueCount: 0, nodes: [] },
            }),
        );
    });
});

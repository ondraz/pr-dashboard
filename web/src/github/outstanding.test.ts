import { validate } from "@octokit/graphql-schema";
import { graphql as mockGraphql } from "msw/graphql";
import { HttpResponse } from "msw/http";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createGitHubClient } from "./client.ts";
import { batchQuery, fetchOutstandingWork, pullDetailOf } from "./outstanding.ts";
import { outstanding, pullDetailFields, pullJson, thread } from "./testFixtures.ts";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const github = mockGraphql.link("https://api.github.com/graphql");

describe("batchQuery", () => {
    it("is valid against GitHub's schema", () => {
        expect(validate(batchQuery(10)).map((error) => error.message)).toEqual([]);
    });
});

describe("fetchOutstandingWork", () => {
    it("reads PRs ten to a query and pages long thread lists on their own", async () => {
        const prs = Array.from({ length: 12 }, (_, i) => ({ repoFullName: "acme/widgets", number: i + 1 }));
        const batchSizes: number[] = [];
        const pagedAfter: unknown[] = [];
        const number3Error = [{ message: "Could not resolve to a Repository" }];
        server.use(
            github.query("OutstandingWorkBatch", ({ variables }) => {
                const count = Object.keys(variables).filter((name) => name.startsWith("number")).length;
                batchSizes.push(count);
                const data: Record<string, unknown> = {};
                for (let n = 0; n < count; n++) {
                    const number = variables[`number${n}`];
                    if (number === 3) {
                        data[`pr${n}`] = null;
                    } else if (number === 1) {
                        data[`pr${n}`] = {
                            pullRequest: outstanding([thread(false, "bob", "bob", "PRR_b", 2)], {
                                nextCursor: "c1",
                                mergeQueueEntry: { position: 2, state: "QUEUED" },
                            }),
                        };
                    } else {
                        data[`pr${n}`] = { pullRequest: outstanding([]) };
                    }
                }
                return HttpResponse.json({ data, errors: number3Error });
            }),
            github.query("ReviewThreadsPage", ({ variables }) => {
                pagedAfter.push(variables.after);
                const next = variables.after === "c1" ? "c2" : null;
                return HttpResponse.json({
                    data: {
                        repository: {
                            pullRequest: {
                                reviewThreads: {
                                    pageInfo: { hasNextPage: next !== null, endCursor: next },
                                    nodes: [thread(false, "carol", "carol"), thread(true, "carol", "carol")],
                                },
                            },
                        },
                    },
                });
            }),
        );
        const progress: number[] = [];

        const work = await fetchOutstandingWork(createGitHubClient({ token: "t" }), prs, {
            onProgress: (done) => progress.push(done),
        });

        expect(batchSizes.sort()).toEqual([10, 2]);
        expect(pagedAfter).toEqual(["c1", "c2"]);
        expect(work.get("acme/widgets#1")).toMatchObject({
            threads: 3,
            comments: 4,
            mergeQueue: { position: 2, state: "QUEUED" },
        });
        expect(work.get("acme/widgets#2")).toMatchObject({ threads: 0, copilot: null });
        expect(work.has("acme/widgets#3")).toBe(false);
        expect(progress).toHaveLength(2);
        expect(progress.at(-1)).toBe(12);
    });

    it("reads draft state, head and reviews, and the viewer's own reviews only when asked", async () => {
        const asked: unknown[] = [];
        server.use(
            github.query("OutstandingWorkBatch", ({ variables }) => {
                asked.push({ viewer: variables.viewer, withViewer: variables.withViewer });
                return HttpResponse.json({
                    data: {
                        pr0: {
                            pullRequest: outstanding([], {
                                isDraft: true,
                                headRefOid: "tip-sha",
                                verdicts: [{ state: "APPROVED", author: { login: "bob" } }],
                                viewerReviews: variables.withViewer
                                    ? [
                                          {
                                              state: "CHANGES_REQUESTED",
                                              submittedAt: "2026-11-24T10:00:00Z",
                                              commit: { oid: "old-sha" },
                                              author: { login: "alice" },
                                          },
                                      ]
                                    : undefined,
                            }),
                        },
                    },
                });
            }),
        );
        const client = createGitHubClient({ token: "t" });
        const pr = [{ repoFullName: "acme/widgets", number: 1 }];

        const plain = (await fetchOutstandingWork(client, pr)).get("acme/widgets#1");
        expect(plain).toMatchObject({
            isDraft: true,
            headSha: "tip-sha",
            verdicts: [{ state: "APPROVED", user: { login: "bob" } }],
            viewerReviews: null,
        });
        const viewer = (await fetchOutstandingWork(client, pr, { login: "alice" })).get("acme/widgets#1");
        expect(viewer?.viewerReviews).toEqual([
            {
                state: "CHANGES_REQUESTED",
                user: { login: "alice" },
                commit_id: "old-sha",
                submitted_at: "2026-11-24T10:00:00Z",
            },
        ]);
        expect(asked).toEqual([
            { viewer: null, withViewer: false },
            { viewer: "alice", withViewer: true },
        ]);
    });

    it("reads each PR's details only when asked", async () => {
        const asked: unknown[] = [];
        const pull = pullJson("acme/widgets", 1, "tip", "main");
        server.use(
            github.query("OutstandingWorkBatch", ({ variables }) => {
                asked.push(variables.withDetails);
                const work = outstanding([], { isDraft: true });
                return HttpResponse.json({
                    data: {
                        pr0: { pullRequest: variables.withDetails ? { ...work, ...pullDetailFields(pull) } : work },
                    },
                });
            }),
        );
        const client = createGitHubClient({ token: "t" });
        const pr = [{ repoFullName: "acme/widgets", number: 1 }];

        expect((await fetchOutstandingWork(client, pr)).get("acme/widgets#1")?.detail).toBeNull();
        const detail = (await fetchOutstandingWork(client, pr, { details: true })).get("acme/widgets#1")?.detail;
        expect(detail).toMatchObject({ number: 1, draft: true, head: { label: "acme:tip" }, base: { ref: "main" } });
        expect(asked).toEqual([false, true]);
    });

    it("leaves out only the PRs of a batch that fails, and fails only when every batch does", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const prs = Array.from({ length: 12 }, (_, i) => ({ repoFullName: "acme/widgets", number: i + 1 }));
        let failFirst = true;
        let failAll = false;
        server.use(
            github.query("OutstandingWorkBatch", ({ variables }) => {
                if (failAll || (failFirst && variables.number0 === 1)) {
                    return HttpResponse.json({ errors: [{ message: "Bad gateway" }] }, { status: 502 });
                }
                const data: Record<string, unknown> = {};
                for (let n = 0; `number${n}` in variables; n++) data[`pr${n}`] = { pullRequest: outstanding([]) };
                return HttpResponse.json({ data });
            }),
        );
        const client = createGitHubClient({ token: "t" });
        const done: number[] = [];

        const work = await fetchOutstandingWork(client, prs, { onProgress: (count) => done.push(count) });
        expect([...work.keys()]).toEqual(["acme/widgets#11", "acme/widgets#12"]);
        expect(done.at(-1)).toBe(12);
        expect(warn).toHaveBeenCalledWith("Failed to read a batch of PRs:", expect.anything());

        failFirst = false;
        failAll = true;
        await expect(fetchOutstandingWork(client, prs)).rejects.toThrow();
        warn.mockRestore();
    });

    it("stops paging after 500 threads", async () => {
        let pages = 0;
        server.use(
            github.query("OutstandingWorkBatch", () =>
                HttpResponse.json({ data: { pr0: { pullRequest: outstanding([], { nextCursor: "c0" }) } } }),
            ),
            github.query("ReviewThreadsPage", ({ variables }) => {
                pages++;
                const cursor = `${variables.after}+`;
                return HttpResponse.json({
                    data: {
                        repository: {
                            pullRequest: {
                                reviewThreads: { pageInfo: { hasNextPage: true, endCursor: cursor }, nodes: [] },
                            },
                        },
                    },
                });
            }),
        );
        await fetchOutstandingWork(createGitHubClient({ token: "t" }), [{ repoFullName: "acme/widgets", number: 1 }]);
        expect(pages).toBe(4);
    });

    it("reads Copilot's latest verdict and the viewer's own threads", async () => {
        server.use(
            github.query("OutstandingWorkBatch", () =>
                HttpResponse.json({
                    data: {
                        pr0: {
                            pullRequest: outstanding(
                                [thread(false, "alice", "bob", "PRR_a"), thread(false, "alice", "alice", "PRR_a")],
                                {
                                    reviews: [
                                        {
                                            id: "PRR_old",
                                            databaseId: 1,
                                            state: "COMMENTED",
                                            body: "## Approval recommended",
                                            author: { login: "copilot-pull-request-reviewer" },
                                        },
                                        {
                                            id: "PRR_new",
                                            databaseId: 2,
                                            state: "COMMENTED",
                                            body: "## Changes recommended",
                                            author: { login: "copilot-pull-request-reviewer" },
                                        },
                                        {
                                            id: "PRR_a",
                                            databaseId: 3,
                                            state: "COMMENTED",
                                            body: "",
                                            author: { login: "alice" },
                                        },
                                    ],
                                },
                            ),
                        },
                    },
                }),
            ),
        );
        const work = await fetchOutstandingWork(
            createGitHubClient({ token: "t" }),
            [{ repoFullName: "acme/widgets", number: 1 }],
            { login: "alice" },
        );
        expect(work.get("acme/widgets#1")).toMatchObject({
            mine: 2,
            replies: 1,
            copilot: { id: "PRR_new", databaseId: 2, label: "Changes recommended", owing: true },
        });
    });

    it("asks nothing for no PRs", async () => {
        expect((await fetchOutstandingWork(createGitHubClient({ token: "t" }), [])).size).toBe(0);
    });
});

describe("pullDetailOf", () => {
    const fields = pullDetailFields(
        pullJson("acme/widgets", 12, "tip", "mid", {
            mergeable: false,
            requested_reviewers: [{ login: "bob" }],
            auto_merge: { merge_method: "squash", enabled_by: { login: "alice" } },
            labels: [{ name: "backend", color: "ff0000" }],
        }),
    ) as Parameters<typeof pullDetailOf>[0];

    it("reads what the stack index needs as REST names it", () => {
        expect(pullDetailOf(fields, true)).toEqual({
            number: 12,
            title: "Change 12",
            html_url: "https://github.com/acme/widgets/pull/12",
            body: "",
            draft: true,
            mergeable: false,
            updated_at: "2026-11-25T10:00:00Z",
            user: { login: "alice" },
            labels: [{ name: "backend", color: "ff0000" }],
            requested_reviewers: [{ login: "bob" }],
            auto_merge: { merge_method: "squash", enabled_by: { login: "alice" } },
            head: { label: "acme:tip", ref: "tip", repo: { full_name: "acme/widgets" } },
            base: { label: "acme:mid", ref: "mid", repo: { full_name: "acme/widgets", default_branch: "main" } },
        });
    });

    it("leaves mergeability open while GitHub computes it, and skips team reviewers", () => {
        const detail = pullDetailOf(
            {
                ...fields,
                mergeable: "UNKNOWN",
                reviewRequests: { nodes: [{ requestedReviewer: {} }, { requestedReviewer: { login: "carol" } }] },
                autoMergeRequest: null,
            },
            false,
        );
        expect(detail).toMatchObject({ mergeable: null, requested_reviewers: [{ login: "carol" }], auto_merge: null });
    });

    it("labels a fork's head by its owner, and a deleted fork's not at all", () => {
        const fork = pullDetailOf(
            {
                ...fields,
                headRepositoryOwner: { login: "dave" },
                headRepository: { nameWithOwner: "dave/widgets" },
            },
            false,
        );
        expect(fork.head).toEqual({ label: "dave:tip", ref: "tip", repo: { full_name: "dave/widgets" } });
        const gone = pullDetailOf({ ...fields, headRepositoryOwner: null, headRepository: null }, false);
        expect(gone.head).toEqual({ label: null, ref: "tip", repo: null });
    });
});

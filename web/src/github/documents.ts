import { graphql } from "./gql/index.ts";

// Sent once per search, the other two left out: GitHub resolves a query's searches one after
// another, and all three in one query ran past its 10-second limit. Only the viewer's own PRs show
// conflicts, so only that search asks for mergeability, which GitHub may work out on the spot.
export const changeProbeQuery = graphql(`
    query ChangeProbe(
        $mine: String!
        $requested: String!
        $reviewed: String!
        $withMine: Boolean!
        $withRequested: Boolean!
        $withReviewed: Boolean!
    ) {
        mine: search(type: ISSUE, query: $mine, first: 100) @include(if: $withMine) {
            ...ChangeProbeHits
            nodes {
                ... on PullRequest {
                    mergeable
                }
            }
        }
        requested: search(type: ISSUE, query: $requested, first: 100) @include(if: $withRequested) {
            ...ChangeProbeHits
        }
        reviewed: search(type: ISSUE, query: $reviewed, first: 100) @include(if: $withReviewed) {
            ...ChangeProbeHits
        }
    }

    fragment ChangeProbeHits on SearchResultItemConnection {
        issueCount
        nodes {
            ... on PullRequest {
                id
                updatedAt
                headRefOid
                isDraft
                mergeQueueEntry {
                    position
                }
            }
        }
    }
`);

export const reviewThreadPageFragment = graphql(`
    fragment ReviewThreadPage on PullRequestReviewThreadConnection {
        pageInfo {
            hasNextPage
            endCursor
        }
        nodes {
            isResolved
            comments(first: 1) {
                totalCount
                nodes {
                    state
                    pullRequestReview {
                        id
                    }
                    author {
                        login
                    }
                }
            }
            lastComment: comments(last: 1) {
                nodes {
                    author {
                        login
                    }
                }
            }
        }
    }
`);

/** Reads 20 reviews, newest last, to find Copilot's latest. */
export const outstandingWorkFragment = graphql(`
    fragment OutstandingWork on PullRequest {
        reviewThreads(first: 100) {
            ...ReviewThreadPage
        }
        reviews(last: 20) {
            nodes {
                id
                databaseId
                state
                body
                author {
                    login
                }
            }
        }
        mergeQueueEntry {
            position
            state
        }
        state
        isDraft
        headRefOid
        # Each reviewer's latest approval or change request, which decides the PR's review state.
        latestOpinionatedReviews(first: 100) {
            nodes {
                state
                author {
                    login
                }
            }
        }
        # The viewer's own reviews, oldest first, for the review tabs; asked for only there.
        viewerReviews: reviews(last: 100, author: $viewer) @include(if: $withViewer) {
            nodes {
                state
                submittedAt
                commit {
                    oid
                }
                author {
                    login
                }
            }
        }
        # What the stack index reads of the viewer's own PRs, which REST would take a request each for.
        ...PullDetailFields @include(if: $withDetails)
    }
`);

export const pullDetailFragment = graphql(`
    fragment PullDetailFields on PullRequest {
        number
        title
        url
        body
        updatedAt
        mergeable
        labels(first: 20) {
            nodes {
                name
                color
            }
        }
        author {
            login
        }
        reviewRequests(first: 100) {
            nodes {
                requestedReviewer {
                    ... on User {
                        login
                    }
                    ... on Bot {
                        login
                    }
                    ... on Mannequin {
                        login
                    }
                }
            }
        }
        autoMergeRequest {
            mergeMethod
            enabledBy {
                login
            }
        }
        headRefName
        headRepositoryOwner {
            login
        }
        headRepository {
            nameWithOwner
        }
        baseRefName
        baseRepository {
            nameWithOwner
            owner {
                login
            }
            defaultBranchRef {
                name
            }
        }
    }
`);

export const reviewThreadsPageQuery = graphql(`
    query ReviewThreadsPage($owner: String!, $name: String!, $number: Int!, $after: String) {
        repository(owner: $owner, name: $name) {
            pullRequest(number: $number) {
                reviewThreads(first: 100, after: $after) {
                    ...ReviewThreadPage
                }
            }
        }
    }
`);

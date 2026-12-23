/* eslint-disable */
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
/** Represents an annotation's information level. */
export type CheckAnnotationLevel =
  /** An annotation indicating an inescapable error. */
  | 'FAILURE'
  /** An annotation indicating some information. */
  | 'NOTICE'
  /** An annotation indicating an ignorable error. */
  | 'WARNING';

/** The possible states for a check suite or run conclusion. */
export type CheckConclusionState =
  /** The check suite or run requires action. */
  | 'ACTION_REQUIRED'
  /** The check suite or run has been cancelled. */
  | 'CANCELLED'
  /** The check suite or run has failed. */
  | 'FAILURE'
  /** The check suite or run was neutral. */
  | 'NEUTRAL'
  /** The check suite or run was skipped. */
  | 'SKIPPED'
  /** The check suite or run was marked stale by GitHub. Only GitHub can use this conclusion. */
  | 'STALE'
  /** The check suite or run has failed at startup. */
  | 'STARTUP_FAILURE'
  /** The check suite or run has succeeded. */
  | 'SUCCESS'
  /** The check suite or run has timed out. */
  | 'TIMED_OUT';

/** The possible states of a check run in a status rollup. */
export type CheckRunState =
  /** The check run requires action. */
  | 'ACTION_REQUIRED'
  /** The check run has been cancelled. */
  | 'CANCELLED'
  /** The check run has been completed. */
  | 'COMPLETED'
  /** The check run has failed. */
  | 'FAILURE'
  /** The check run is in progress. */
  | 'IN_PROGRESS'
  /** The check run was neutral. */
  | 'NEUTRAL'
  /** The check run is in pending state. */
  | 'PENDING'
  /** The check run has been queued. */
  | 'QUEUED'
  /** The check run was skipped. */
  | 'SKIPPED'
  /** The check run was marked stale by GitHub. Only GitHub can use this conclusion. */
  | 'STALE'
  /** The check run has failed at startup. */
  | 'STARTUP_FAILURE'
  /** The check run has succeeded. */
  | 'SUCCESS'
  /** The check run has timed out. */
  | 'TIMED_OUT'
  /** The check run is in waiting state. */
  | 'WAITING';

/** The possible states for a check suite or run status. */
export type CheckStatusState =
  /** The check suite or run has been completed. */
  | 'COMPLETED'
  /** The check suite or run is in progress. */
  | 'IN_PROGRESS'
  /** The check suite or run is in pending state. */
  | 'PENDING'
  /** The check suite or run has been queued. */
  | 'QUEUED'
  /** The check suite or run has been requested. */
  | 'REQUESTED'
  /** The check suite or run is in waiting state. */
  | 'WAITING';

/** The possible sides of a diff. */
export type DiffSide =
  /** The left side of the diff. */
  | 'LEFT'
  /** The right side of the diff. */
  | 'RIGHT';

/** The possible viewed states of a file . */
export type FileViewedState =
  /** The file has new changes since last viewed. */
  | 'DISMISSED'
  /** The file has not been marked as viewed. */
  | 'UNVIEWED'
  /** The file has been marked as viewed. */
  | 'VIEWED';

/** The possible states of an issue. */
export type IssueState =
  /** An issue that has been closed */
  | 'CLOSED'
  /** An issue that is still open */
  | 'OPEN';

/** The possible states for a merge queue entry. */
export type MergeQueueEntryState =
  /** The entry is currently waiting for checks to pass. */
  | 'AWAITING_CHECKS'
  /** The entry is currently locked. */
  | 'LOCKED'
  /** The entry is currently mergeable. */
  | 'MERGEABLE'
  /** The entry is currently queued. */
  | 'QUEUED'
  /** The entry is currently unmergeable. */
  | 'UNMERGEABLE';

/** Detailed status information about a pull request merge. */
export type MergeStateStatus =
  /** The head ref is out of date. */
  | 'BEHIND'
  /** The merge is blocked. */
  | 'BLOCKED'
  /** Mergeable and passing commit status. */
  | 'CLEAN'
  /** The merge commit cannot be cleanly created. */
  | 'DIRTY'
  /** The merge is blocked due to the pull request being a draft. */
  | 'DRAFT'
  /** Mergeable with passing commit status and pre-receive hooks. */
  | 'HAS_HOOKS'
  /** The state cannot currently be determined. */
  | 'UNKNOWN'
  /** Mergeable with non-passing commit status. */
  | 'UNSTABLE';

/** Whether or not a PullRequest can be merged. */
export type MergeableState =
  /** The pull request cannot be merged due to merge conflicts. */
  | 'CONFLICTING'
  /** The pull request can be merged. */
  | 'MERGEABLE'
  /** The mergeability of the pull request is still being calculated. */
  | 'UNKNOWN';

/** The possible methods for updating a pull request's head branch with the base branch. */
export type PullRequestBranchUpdateMethod =
  /** Update branch via merge */
  | 'MERGE'
  /** Update branch via rebase */
  | 'REBASE';

/** Represents available types of methods to use when merging a pull request. */
export type PullRequestMergeMethod =
  /** Add all commits from the head branch to the base branch with a merge commit. */
  | 'MERGE'
  /** Add all commits from the head branch onto the base branch individually. */
  | 'REBASE'
  /** Combine all commits from the head branch into a single commit in the base branch. */
  | 'SQUASH';

/** The possible states of a pull request review comment. */
export type PullRequestReviewCommentState =
  /** A comment that is part of a pending review */
  | 'PENDING'
  /** A comment that is part of a submitted review */
  | 'SUBMITTED';

/** The review status of a pull request. */
export type PullRequestReviewDecision =
  /** The pull request has received an approving review. */
  | 'APPROVED'
  /** Changes have been requested on the pull request. */
  | 'CHANGES_REQUESTED'
  /** A review is required before the pull request can be merged. */
  | 'REVIEW_REQUIRED';

/** The possible events to perform on a pull request review. */
export type PullRequestReviewEvent =
  /** Submit feedback and approve merging these changes. */
  | 'APPROVE'
  /** Submit general feedback without explicit approval. */
  | 'COMMENT'
  /** Dismiss review so it now longer effects merging. */
  | 'DISMISS'
  /** Submit feedback that must be addressed before merging. */
  | 'REQUEST_CHANGES';

/** The possible states of a pull request review. */
export type PullRequestReviewState =
  /** A review allowing the pull request to merge. */
  | 'APPROVED'
  /** A review blocking the pull request from merging. */
  | 'CHANGES_REQUESTED'
  /** An informational review. */
  | 'COMMENTED'
  /** A review that has been dismissed. */
  | 'DISMISSED'
  /** A review that has not yet been submitted. */
  | 'PENDING';

/** The possible subject types of a pull request review comment. */
export type PullRequestReviewThreadSubjectType =
  /** A comment that has been made against the file of a pull request */
  | 'FILE'
  /** A comment that has been made against the line of a pull request */
  | 'LINE';

/** The possible states of a pull request. */
export type PullRequestState =
  /** A pull request that has been closed without being merged. */
  | 'CLOSED'
  /** A pull request that has been closed by being merged. */
  | 'MERGED'
  /** A pull request that is still open. */
  | 'OPEN';

/** Emojis that can be attached to Issues, Pull Requests and Comments. */
export type ReactionContent =
  /** Represents the `:confused:` emoji. */
  | 'CONFUSED'
  /** Represents the `:eyes:` emoji. */
  | 'EYES'
  /** Represents the `:heart:` emoji. */
  | 'HEART'
  /** Represents the `:hooray:` emoji. */
  | 'HOORAY'
  /** Represents the `:laugh:` emoji. */
  | 'LAUGH'
  /** Represents the `:rocket:` emoji. */
  | 'ROCKET'
  /** Represents the `:-1:` emoji. */
  | 'THUMBS_DOWN'
  /** Represents the `:+1:` emoji. */
  | 'THUMBS_UP';

/** The possible commit status states. */
export type StatusState =
  /** Status is errored. */
  | 'ERROR'
  /** Status is expected. */
  | 'EXPECTED'
  /** Status is failing. */
  | 'FAILURE'
  /** Status is pending. */
  | 'PENDING'
  /** Status is successful. */
  | 'SUCCESS';

export type CommitChecksQueryVariables = Exact<{
  owner: string;
  name: string;
  oid: string;
  number: number;
  after?: string | null | undefined;
}>;


export type CommitChecksQuery = { repository: { object:
      | { statusCheckRollup: { state: StatusState, contexts: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<
              | { __typename: 'CheckRun', id: string, databaseId: number | null, name: string, status: CheckStatusState, conclusion: CheckConclusionState | null, detailsUrl: string | null, url: string, startedAt: string | null, completedAt: string | null, title: string | null, summary: string | null, isRequired: boolean, checkSuite: { app: { name: string } | null, workflowRun: { workflow: { name: string } } | null }, annotations: { totalCount: number, nodes: Array<{ annotationLevel: CheckAnnotationLevel | null, path: string, title: string | null, message: string, rawDetails: string | null, blobUrl: string, location: { start: { line: number }, end: { line: number } } } | null> | null } | null }
              | { __typename: 'StatusContext', id: string, context: string, state: StatusState, description: string | null, targetUrl: string | null, createdAt: string, isRequired: boolean, creator:
                  | { login: string }
                  | { login: string }
                  | { login: string }
                  | { login: string }
                  | { login: string }
                 | null }
             | null> | null } } | null }
      | Record<PropertyKey, never>
     | null } | null };

export type ChangeProbeQueryVariables = Exact<{
  mine: string;
  requested: string;
  reviewed: string;
  withMine: boolean;
  withRequested: boolean;
  withReviewed: boolean;
}>;


export type ChangeProbeQuery = { mine?: { issueCount: number, nodes: Array<
      | { mergeable: MergeableState, id: string, updatedAt: string, headRefOid: string, isDraft: boolean, mergeQueueEntry: { position: number } | null }
      | Record<PropertyKey, never>
     | null> | null }, requested?: { issueCount: number, nodes: Array<
      | { id: string, updatedAt: string, headRefOid: string, isDraft: boolean, mergeQueueEntry: { position: number } | null }
      | Record<PropertyKey, never>
     | null> | null }, reviewed?: { issueCount: number, nodes: Array<
      | { id: string, updatedAt: string, headRefOid: string, isDraft: boolean, mergeQueueEntry: { position: number } | null }
      | Record<PropertyKey, never>
     | null> | null } };

export type ChangeProbeHitsFragment = { issueCount: number, nodes: Array<
    | { id: string, updatedAt: string, headRefOid: string, isDraft: boolean, mergeQueueEntry: { position: number } | null }
    | Record<PropertyKey, never>
   | null> | null };

export type ReviewThreadPageFragment = { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ isResolved: boolean, comments: { totalCount: number, nodes: Array<{ state: PullRequestReviewCommentState, pullRequestReview: { id: string } | null, author:
          | { login: string }
          | { login: string }
          | { login: string }
          | { login: string }
          | { login: string }
         | null } | null> | null }, lastComment: { nodes: Array<{ author:
          | { login: string }
          | { login: string }
          | { login: string }
          | { login: string }
          | { login: string }
         | null } | null> | null } } | null> | null };

export type OutstandingWorkFragment = { isDraft: boolean, headRefOid: string, reviewThreads: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ isResolved: boolean, comments: { totalCount: number, nodes: Array<{ state: PullRequestReviewCommentState, pullRequestReview: { id: string } | null, author:
            | { login: string }
            | { login: string }
            | { login: string }
            | { login: string }
            | { login: string }
           | null } | null> | null }, lastComment: { nodes: Array<{ author:
            | { login: string }
            | { login: string }
            | { login: string }
            | { login: string }
            | { login: string }
           | null } | null> | null } } | null> | null }, reviews: { nodes: Array<{ id: string, databaseId: number | null, state: PullRequestReviewState, body: string, author:
        | { login: string }
        | { login: string }
        | { login: string }
        | { login: string }
        | { login: string }
       | null } | null> | null } | null, mergeQueueEntry: { position: number, state: MergeQueueEntryState } | null, latestOpinionatedReviews: { nodes: Array<{ state: PullRequestReviewState, author:
        | { login: string }
        | { login: string }
        | { login: string }
        | { login: string }
        | { login: string }
       | null } | null> | null } | null, viewerReviews?: { nodes: Array<{ state: PullRequestReviewState, submittedAt: string | null, commit: { oid: string } | null, author:
        | { login: string }
        | { login: string }
        | { login: string }
        | { login: string }
        | { login: string }
       | null } | null> | null } | null } & { number?: number, title?: string, url?: string, body?: string, updatedAt?: string, mergeable?: MergeableState, headRefName?: string, baseRefName?: string, author?:
    | { login: string }
    | { login: string }
    | { login: string }
    | { login: string }
    | { login: string }
   | null, reviewRequests?: { nodes: Array<{ requestedReviewer:
        | { login: string }
        | { login: string }
        | { login: string }
        | Record<PropertyKey, never>
       | null } | null> | null } | null, autoMergeRequest?: { mergeMethod: PullRequestMergeMethod, enabledBy:
      | { login: string }
      | { login: string }
      | { login: string }
      | { login: string }
      | { login: string }
     | null } | null, headRepositoryOwner?:
    | { login: string }
    | { login: string }
   | null, headRepository?: { nameWithOwner: string } | null, baseRepository?: { nameWithOwner: string, owner:
      | { login: string }
      | { login: string }
    , defaultBranchRef: { name: string } | null } | null };

export type PullDetailFieldsFragment = { number: number, title: string, url: string, body: string, updatedAt: string, mergeable: MergeableState, headRefName: string, baseRefName: string, author:
    | { login: string }
    | { login: string }
    | { login: string }
    | { login: string }
    | { login: string }
   | null, reviewRequests: { nodes: Array<{ requestedReviewer:
        | { login: string }
        | { login: string }
        | { login: string }
        | Record<PropertyKey, never>
       | null } | null> | null } | null, autoMergeRequest: { mergeMethod: PullRequestMergeMethod, enabledBy:
      | { login: string }
      | { login: string }
      | { login: string }
      | { login: string }
      | { login: string }
     | null } | null, headRepositoryOwner:
    | { login: string }
    | { login: string }
   | null, headRepository: { nameWithOwner: string } | null, baseRepository: { nameWithOwner: string, owner:
      | { login: string }
      | { login: string }
    , defaultBranchRef: { name: string } | null } | null };

export type ReviewThreadsPageQueryVariables = Exact<{
  owner: string;
  name: string;
  number: number;
  after?: string | null | undefined;
}>;


export type ReviewThreadsPageQuery = { repository: { pullRequest: { reviewThreads: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ isResolved: boolean, comments: { totalCount: number, nodes: Array<{ state: PullRequestReviewCommentState, pullRequestReview: { id: string } | null, author:
                | { login: string }
                | { login: string }
                | { login: string }
                | { login: string }
                | { login: string }
               | null } | null> | null }, lastComment: { nodes: Array<{ author:
                | { login: string }
                | { login: string }
                | { login: string }
                | { login: string }
                | { login: string }
               | null } | null> | null } } | null> | null } } | null } | null };

export type LandingStateQueryVariables = Exact<{
  owner: string;
  name: string;
  number: number;
}>;


export type LandingStateQuery = { repository: { pullRequest: { id: string, number: number, title: string, state: PullRequestState, isDraft: boolean, baseRefName: string, headRefOid: string, mergeable: MergeableState, mergeStateStatus: MergeStateStatus, viewerCanUpdate: boolean, viewerCanEditFiles: boolean, viewerCanUpdateBranch: boolean, viewerCanEnableAutoMerge: boolean, viewerCanDisableAutoMerge: boolean, viewerCanClose: boolean, viewerCanReopen: boolean, isMergeQueueEnabled: boolean, mergeQueueEntry: { position: number } | null, autoMergeRequest: { mergeMethod: PullRequestMergeMethod } | null, reviewThreads: { nodes: Array<{ isResolved: boolean } | null> | null }, baseRepository: { mergeCommitAllowed: boolean, squashMergeAllowed: boolean, rebaseMergeAllowed: boolean, viewerDefaultMergeMethod: PullRequestMergeMethod } | null } | null } | null };

export type PullRequestMergeTextQueryVariables = Exact<{
  owner: string;
  name: string;
  number: number;
  method: PullRequestMergeMethod;
}>;


export type PullRequestMergeTextQuery = { repository: { pullRequest: { viewerMergeHeadlineText: string, viewerMergeBodyText: string } | null } | null };

export type MergePullRequestMutationVariables = Exact<{
  pullRequestId: string | number;
  mergeMethod: PullRequestMergeMethod;
  commitHeadline?: string | null | undefined;
  commitBody?: string | null | undefined;
  expectedHeadOid: string;
}>;


export type MergePullRequestMutation = { mergePullRequest: { pullRequest: { id: string } | null } | null };

export type EnableAutoMergeMutationVariables = Exact<{
  pullRequestId: string | number;
  mergeMethod?: PullRequestMergeMethod | null | undefined;
  commitHeadline?: string | null | undefined;
  commitBody?: string | null | undefined;
  expectedHeadOid: string;
}>;


export type EnableAutoMergeMutation = { enablePullRequestAutoMerge: { pullRequest: { id: string } | null } | null };

export type DisableAutoMergeMutationVariables = Exact<{
  pullRequestId: string | number;
}>;


export type DisableAutoMergeMutation = { disablePullRequestAutoMerge: { pullRequest: { id: string } | null } | null };

export type EnqueuePullRequestMutationVariables = Exact<{
  pullRequestId: string | number;
  expectedHeadOid: string;
}>;


export type EnqueuePullRequestMutation = { enqueuePullRequest: { mergeQueueEntry: { position: number } | null } | null };

export type DequeuePullRequestMutationVariables = Exact<{
  pullRequestId: string | number;
}>;


export type DequeuePullRequestMutation = { dequeuePullRequest: { mergeQueueEntry: { id: string } | null } | null };

export type UpdatePullRequestBranchMutationVariables = Exact<{
  pullRequestId: string | number;
  expectedHeadOid: string;
  updateMethod: PullRequestBranchUpdateMethod;
}>;


export type UpdatePullRequestBranchMutation = { updatePullRequestBranch: { pullRequest: { id: string } | null } | null };

export type MarkReadyForReviewMutationVariables = Exact<{
  pullRequestId: string | number;
}>;


export type MarkReadyForReviewMutation = { markPullRequestReadyForReview: { pullRequest: { id: string } | null } | null };

export type ConvertToDraftMutationVariables = Exact<{
  pullRequestId: string | number;
}>;


export type ConvertToDraftMutation = { convertPullRequestToDraft: { pullRequest: { id: string } | null } | null };

export type ClosePullRequestMutationVariables = Exact<{
  pullRequestId: string | number;
}>;


export type ClosePullRequestMutation = { closePullRequest: { pullRequest: { id: string } | null } | null };

export type UpdatePullRequestMutationVariables = Exact<{
  pullRequestId: string | number;
  title?: string | null | undefined;
  body?: string | null | undefined;
}>;


export type UpdatePullRequestMutation = { updatePullRequest: { pullRequest: { id: string } | null } | null };

export type ReopenPullRequestMutationVariables = Exact<{
  pullRequestId: string | number;
}>;


export type ReopenPullRequestMutation = { reopenPullRequest: { pullRequest: { id: string } | null } | null };

export type AssignableUsersQueryVariables = Exact<{
  owner: string;
  name: string;
  query?: string | null | undefined;
}>;


export type AssignableUsersQuery = { repository: { assignableUsers: { nodes: Array<{ id: string, login: string, avatarUrl: string } | null> | null } } | null };

type ActorFields_Bot_Fragment = { login: string, avatarUrl: string, url: string };

type ActorFields_EnterpriseUserAccount_Fragment = { login: string, avatarUrl: string, url: string };

type ActorFields_Mannequin_Fragment = { login: string, avatarUrl: string, url: string };

type ActorFields_Organization_Fragment = { login: string, avatarUrl: string, url: string };

type ActorFields_User_Fragment = { login: string, avatarUrl: string, url: string };

export type ActorFieldsFragment =
  | ActorFields_Bot_Fragment
  | ActorFields_EnterpriseUserAccount_Fragment
  | ActorFields_Mannequin_Fragment
  | ActorFields_Organization_Fragment
  | ActorFields_User_Fragment
;

export type ReactionGroupFieldsFragment = { content: ReactionContent, viewerHasReacted: boolean, reactors: { totalCount: number } };

type RequestedReviewerFields_Bot_Fragment = { login: string };

type RequestedReviewerFields_Mannequin_Fragment = { login: string };

type RequestedReviewerFields_Team_Fragment = { name: string, combinedSlug: string };

type RequestedReviewerFields_User_Fragment = { login: string };

export type RequestedReviewerFieldsFragment =
  | RequestedReviewerFields_Bot_Fragment
  | RequestedReviewerFields_Mannequin_Fragment
  | RequestedReviewerFields_Team_Fragment
  | RequestedReviewerFields_User_Fragment
;

export type PullCommitFieldsFragment = { oid: string, abbreviatedOid: string, messageHeadline: string, committedDate: string, url: string, author: { name: string | null, avatarUrl: string, user: { login: string } | null } | null };

export type TimelinePageFragment = { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<
    | { __typename: 'AddedToMergeQueueEvent' }
    | { __typename: 'AddedToProjectEvent' }
    | { __typename: 'AssignedEvent' }
    | { __typename: 'AutoMergeDisabledEvent' }
    | { __typename: 'AutoMergeEnabledEvent' }
    | { __typename: 'AutoRebaseEnabledEvent' }
    | { __typename: 'AutoSquashEnabledEvent' }
    | { __typename: 'AutomaticBaseChangeFailedEvent' }
    | { __typename: 'AutomaticBaseChangeSucceededEvent' }
    | { __typename: 'BaseRefChangedEvent', id: string, createdAt: string, previousRefName: string, currentRefName: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null }
    | { __typename: 'BaseRefDeletedEvent' }
    | { __typename: 'BaseRefForcePushedEvent' }
    | { __typename: 'ClosedEvent', id: string, createdAt: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null }
    | { __typename: 'CommentDeletedEvent' }
    | { __typename: 'ConnectedEvent' }
    | { __typename: 'ConvertToDraftEvent', id: string, createdAt: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null }
    | { __typename: 'ConvertedNoteToIssueEvent' }
    | { __typename: 'ConvertedToDiscussionEvent' }
    | { __typename: 'CrossReferencedEvent' }
    | { __typename: 'DemilestonedEvent' }
    | { __typename: 'DeployedEvent' }
    | { __typename: 'DeploymentEnvironmentChangedEvent' }
    | { __typename: 'DisconnectedEvent' }
    | { __typename: 'HeadRefDeletedEvent' }
    | { __typename: 'HeadRefForcePushedEvent', id: string, createdAt: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null, beforeCommit: { abbreviatedOid: string } | null, afterCommit: { abbreviatedOid: string } | null }
    | { __typename: 'HeadRefRestoredEvent' }
    | { __typename: 'IssueComment', id: string, createdAt: string, url: string, body: string, bodyHTML: string, viewerCanUpdate: boolean, viewerCanDelete: boolean, viewerCanReact: boolean, author:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null, reactionGroups: Array<{ content: ReactionContent, viewerHasReacted: boolean, reactors: { totalCount: number } }> | null }
    | { __typename: 'LabeledEvent', id: string, createdAt: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null, label: { name: string, color: string } }
    | { __typename: 'LockedEvent' }
    | { __typename: 'MarkedAsDuplicateEvent' }
    | { __typename: 'MentionedEvent' }
    | { __typename: 'MergedEvent', id: string, createdAt: string, mergeRefName: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null, mergeCommit: { abbreviatedOid: string } | null }
    | { __typename: 'MilestonedEvent' }
    | { __typename: 'MovedColumnsInProjectEvent' }
    | { __typename: 'ParentIssueAddedEvent' }
    | { __typename: 'ParentIssueRemovedEvent' }
    | { __typename: 'PinnedEvent' }
    | { __typename: 'PullRequestCommit', id: string, commit: { oid: string, abbreviatedOid: string, messageHeadline: string, committedDate: string, url: string, author: { name: string | null, avatarUrl: string, user: { login: string } | null } | null } }
    | { __typename: 'PullRequestCommitCommentThread' }
    | { __typename: 'PullRequestReview', id: string, createdAt: string, submittedAt: string | null, url: string, state: PullRequestReviewState, body: string, bodyHTML: string, viewerCanUpdate: boolean, viewerCanReact: boolean, author:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null, reactionGroups: Array<{ content: ReactionContent, viewerHasReacted: boolean, reactors: { totalCount: number } }> | null }
    | { __typename: 'PullRequestReviewThread' }
    | { __typename: 'PullRequestRevisionMarker' }
    | { __typename: 'ReadyForReviewEvent', id: string, createdAt: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null }
    | { __typename: 'ReferencedEvent' }
    | { __typename: 'RemovedFromMergeQueueEvent' }
    | { __typename: 'RemovedFromProjectEvent' }
    | { __typename: 'RenamedTitleEvent', id: string, createdAt: string, previousTitle: string, currentTitle: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null }
    | { __typename: 'ReopenedEvent', id: string, createdAt: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null }
    | { __typename: 'ReviewDismissedEvent', id: string, createdAt: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null, dismissedReview: { author:
          | { login: string }
          | { login: string }
          | { login: string }
          | { login: string }
          | { login: string }
         | null } | null }
    | { __typename: 'ReviewRequestRemovedEvent', id: string, createdAt: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null, requestedReviewer:
        | { login: string }
        | { login: string }
        | { name: string, combinedSlug: string }
        | { login: string }
       | null }
    | { __typename: 'ReviewRequestedEvent', id: string, createdAt: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null, requestedReviewer:
        | { login: string }
        | { login: string }
        | { name: string, combinedSlug: string }
        | { login: string }
       | null }
    | { __typename: 'SubIssueAddedEvent' }
    | { __typename: 'SubIssueRemovedEvent' }
    | { __typename: 'SubscribedEvent' }
    | { __typename: 'TransferredEvent' }
    | { __typename: 'UnassignedEvent' }
    | { __typename: 'UnlabeledEvent', id: string, createdAt: string, actor:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null, label: { name: string, color: string } }
    | { __typename: 'UnlockedEvent' }
    | { __typename: 'UnmarkedAsDuplicateEvent' }
    | { __typename: 'UnpinnedEvent' }
    | { __typename: 'UnsubscribedEvent' }
    | { __typename: 'UserBlockedEvent' }
   | null> | null };

export type ReviewThreadDetailPageFragment = { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ id: string, isResolved: boolean, isOutdated: boolean, path: string, line: number | null, originalLine: number | null, startLine: number | null, originalStartLine: number | null, diffSide: DiffSide, startDiffSide: DiffSide | null, subjectType: PullRequestReviewThreadSubjectType, viewerCanReply: boolean, viewerCanResolve: boolean, viewerCanUnresolve: boolean, comments: { totalCount: number, nodes: Array<{ id: string, createdAt: string, url: string, body: string, bodyHTML: string, state: PullRequestReviewCommentState, diffHunk: string, viewerCanUpdate: boolean, viewerCanDelete: boolean, viewerCanReact: boolean, author:
          | { login: string, avatarUrl: string, url: string }
          | { login: string, avatarUrl: string, url: string }
          | { login: string, avatarUrl: string, url: string }
          | { login: string, avatarUrl: string, url: string }
          | { login: string, avatarUrl: string, url: string }
         | null, pullRequestReview: { id: string } | null, reactionGroups: Array<{ content: ReactionContent, viewerHasReacted: boolean, reactors: { totalCount: number } }> | null } | null> | null } } | null> | null };

export type HeadChecksFragment = { headCommit: { nodes: Array<{ commit: { oid: string, statusCheckRollup: { state: StatusState, contexts: { checkRunCountsByState: Array<{ state: CheckRunState, count: number }> | null, statusContextCountsByState: Array<{ state: StatusState, count: number }> | null } } | null } } | null> | null } };

export type PullRequestManageFieldsFragment = { viewerCanUpdate: boolean, viewerCanEditFiles: boolean, viewerCanUpdateBranch: boolean, viewerCanEnableAutoMerge: boolean, viewerCanDisableAutoMerge: boolean, viewerCanClose: boolean, viewerCanReopen: boolean, isMergeQueueEnabled: boolean, baseRepository: { mergeCommitAllowed: boolean, squashMergeAllowed: boolean, rebaseMergeAllowed: boolean, viewerDefaultMergeMethod: PullRequestMergeMethod } | null };

export type PullRequestProbeFieldsFragment = { updatedAt: string, state: PullRequestState, isDraft: boolean, headRefOid: string, mergeable: MergeableState, mergeStateStatus: MergeStateStatus, reviewDecision: PullRequestReviewDecision | null, mergeQueueEntry: { position: number } | null, headCommit: { nodes: Array<{ commit: { statusCheckRollup: { state: StatusState } | null } } | null> | null } };

export type PullRequestProbeQueryVariables = Exact<{
  owner: string;
  name: string;
  number: number;
}>;


export type PullRequestProbeQuery = { repository: { pullRequest: { updatedAt: string, state: PullRequestState, isDraft: boolean, headRefOid: string, mergeable: MergeableState, mergeStateStatus: MergeStateStatus, reviewDecision: PullRequestReviewDecision | null, mergeQueueEntry: { position: number } | null, headCommit: { nodes: Array<{ commit: { statusCheckRollup: { state: StatusState } | null } } | null> | null } } | null } | null };

export type PullRequestDetailQueryVariables = Exact<{
  owner: string;
  name: string;
  number: number;
}>;


export type PullRequestDetailQuery = { repository: { pullRequest: { id: string, number: number, title: string, url: string, state: PullRequestState, isDraft: boolean, createdAt: string, updatedAt: string, baseRefName: string, baseRefOid: string, headRefName: string, isCrossRepository: boolean, body: string, bodyHTML: string, viewerCanReact: boolean, changedFiles: number, additions: number, deletions: number, viewerDidAuthor: boolean, viewerCanUpdate: boolean, viewerCanEditFiles: boolean, viewerCanUpdateBranch: boolean, viewerCanEnableAutoMerge: boolean, viewerCanDisableAutoMerge: boolean, viewerCanClose: boolean, viewerCanReopen: boolean, isMergeQueueEnabled: boolean, headRefOid: string, mergeable: MergeableState, mergeStateStatus: MergeStateStatus, reviewDecision: PullRequestReviewDecision | null, author:
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
        | { login: string, avatarUrl: string, url: string }
       | null, headRepositoryOwner:
        | { login: string }
        | { login: string }
       | null, reactionGroups: Array<{ content: ReactionContent, viewerHasReacted: boolean, reactors: { totalCount: number } }> | null, autoMergeRequest: { mergeMethod: PullRequestMergeMethod, enabledBy:
          | { login: string }
          | { login: string }
          | { login: string }
          | { login: string }
          | { login: string }
         | null } | null, mergeQueueEntry: { position: number, state: MergeQueueEntryState } | null, reviewRequests: { nodes: Array<{ requestedReviewer:
            | { login: string }
            | { login: string }
            | { name: string, combinedSlug: string }
            | { login: string }
           | null } | null> | null } | null, latestReviews: { nodes: Array<{ id: string, state: PullRequestReviewState, submittedAt: string | null, author:
            | { login: string, avatarUrl: string, url: string }
            | { login: string, avatarUrl: string, url: string }
            | { login: string, avatarUrl: string, url: string }
            | { login: string, avatarUrl: string, url: string }
            | { login: string, avatarUrl: string, url: string }
           | null } | null> | null } | null, closingIssuesReferences: { nodes: Array<{ number: number, title: string, url: string, state: IssueState, repository: { nameWithOwner: string } } | null> | null } | null, commits: { totalCount: number }, pendingReview: { nodes: Array<{ id: string, comments: { totalCount: number } } | null> | null } | null, viewerLatestReview: { submittedAt: string | null, commit: { oid: string } | null } | null, reviews: { nodes: Array<{ id: string, databaseId: number | null, state: PullRequestReviewState, body: string, author:
            | { login: string }
            | { login: string }
            | { login: string }
            | { login: string }
            | { login: string }
           | null } | null> | null } | null, reviewThreads: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ id: string, isResolved: boolean, isOutdated: boolean, path: string, line: number | null, originalLine: number | null, startLine: number | null, originalStartLine: number | null, diffSide: DiffSide, startDiffSide: DiffSide | null, subjectType: PullRequestReviewThreadSubjectType, viewerCanReply: boolean, viewerCanResolve: boolean, viewerCanUnresolve: boolean, comments: { totalCount: number, nodes: Array<{ id: string, createdAt: string, url: string, body: string, bodyHTML: string, state: PullRequestReviewCommentState, diffHunk: string, viewerCanUpdate: boolean, viewerCanDelete: boolean, viewerCanReact: boolean, author:
                | { login: string, avatarUrl: string, url: string }
                | { login: string, avatarUrl: string, url: string }
                | { login: string, avatarUrl: string, url: string }
                | { login: string, avatarUrl: string, url: string }
                | { login: string, avatarUrl: string, url: string }
               | null, pullRequestReview: { id: string } | null, reactionGroups: Array<{ content: ReactionContent, viewerHasReacted: boolean, reactors: { totalCount: number } }> | null } | null> | null } } | null> | null }, timelineItems: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<
          | { __typename: 'AddedToMergeQueueEvent' }
          | { __typename: 'AddedToProjectEvent' }
          | { __typename: 'AssignedEvent' }
          | { __typename: 'AutoMergeDisabledEvent' }
          | { __typename: 'AutoMergeEnabledEvent' }
          | { __typename: 'AutoRebaseEnabledEvent' }
          | { __typename: 'AutoSquashEnabledEvent' }
          | { __typename: 'AutomaticBaseChangeFailedEvent' }
          | { __typename: 'AutomaticBaseChangeSucceededEvent' }
          | { __typename: 'BaseRefChangedEvent', id: string, createdAt: string, previousRefName: string, currentRefName: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'BaseRefDeletedEvent' }
          | { __typename: 'BaseRefForcePushedEvent' }
          | { __typename: 'ClosedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'CommentDeletedEvent' }
          | { __typename: 'ConnectedEvent' }
          | { __typename: 'ConvertToDraftEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'ConvertedNoteToIssueEvent' }
          | { __typename: 'ConvertedToDiscussionEvent' }
          | { __typename: 'CrossReferencedEvent' }
          | { __typename: 'DemilestonedEvent' }
          | { __typename: 'DeployedEvent' }
          | { __typename: 'DeploymentEnvironmentChangedEvent' }
          | { __typename: 'DisconnectedEvent' }
          | { __typename: 'HeadRefDeletedEvent' }
          | { __typename: 'HeadRefForcePushedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, beforeCommit: { abbreviatedOid: string } | null, afterCommit: { abbreviatedOid: string } | null }
          | { __typename: 'HeadRefRestoredEvent' }
          | { __typename: 'IssueComment', id: string, createdAt: string, url: string, body: string, bodyHTML: string, viewerCanUpdate: boolean, viewerCanDelete: boolean, viewerCanReact: boolean, author:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, reactionGroups: Array<{ content: ReactionContent, viewerHasReacted: boolean, reactors: { totalCount: number } }> | null }
          | { __typename: 'LabeledEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, label: { name: string, color: string } }
          | { __typename: 'LockedEvent' }
          | { __typename: 'MarkedAsDuplicateEvent' }
          | { __typename: 'MentionedEvent' }
          | { __typename: 'MergedEvent', id: string, createdAt: string, mergeRefName: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, mergeCommit: { abbreviatedOid: string } | null }
          | { __typename: 'MilestonedEvent' }
          | { __typename: 'MovedColumnsInProjectEvent' }
          | { __typename: 'ParentIssueAddedEvent' }
          | { __typename: 'ParentIssueRemovedEvent' }
          | { __typename: 'PinnedEvent' }
          | { __typename: 'PullRequestCommit', id: string, commit: { oid: string, abbreviatedOid: string, messageHeadline: string, committedDate: string, url: string, author: { name: string | null, avatarUrl: string, user: { login: string } | null } | null } }
          | { __typename: 'PullRequestCommitCommentThread' }
          | { __typename: 'PullRequestReview', id: string, createdAt: string, submittedAt: string | null, url: string, state: PullRequestReviewState, body: string, bodyHTML: string, viewerCanUpdate: boolean, viewerCanReact: boolean, author:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, reactionGroups: Array<{ content: ReactionContent, viewerHasReacted: boolean, reactors: { totalCount: number } }> | null }
          | { __typename: 'PullRequestReviewThread' }
          | { __typename: 'PullRequestRevisionMarker' }
          | { __typename: 'ReadyForReviewEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'ReferencedEvent' }
          | { __typename: 'RemovedFromMergeQueueEvent' }
          | { __typename: 'RemovedFromProjectEvent' }
          | { __typename: 'RenamedTitleEvent', id: string, createdAt: string, previousTitle: string, currentTitle: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'ReopenedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'ReviewDismissedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, dismissedReview: { author:
                | { login: string }
                | { login: string }
                | { login: string }
                | { login: string }
                | { login: string }
               | null } | null }
          | { __typename: 'ReviewRequestRemovedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, requestedReviewer:
              | { login: string }
              | { login: string }
              | { name: string, combinedSlug: string }
              | { login: string }
             | null }
          | { __typename: 'ReviewRequestedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, requestedReviewer:
              | { login: string }
              | { login: string }
              | { name: string, combinedSlug: string }
              | { login: string }
             | null }
          | { __typename: 'SubIssueAddedEvent' }
          | { __typename: 'SubIssueRemovedEvent' }
          | { __typename: 'SubscribedEvent' }
          | { __typename: 'TransferredEvent' }
          | { __typename: 'UnassignedEvent' }
          | { __typename: 'UnlabeledEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, label: { name: string, color: string } }
          | { __typename: 'UnlockedEvent' }
          | { __typename: 'UnmarkedAsDuplicateEvent' }
          | { __typename: 'UnpinnedEvent' }
          | { __typename: 'UnsubscribedEvent' }
          | { __typename: 'UserBlockedEvent' }
         | null> | null }, baseRepository: { mergeCommitAllowed: boolean, squashMergeAllowed: boolean, rebaseMergeAllowed: boolean, viewerDefaultMergeMethod: PullRequestMergeMethod } | null, headCommit: { nodes: Array<{ commit: { oid: string, statusCheckRollup: { state: StatusState, contexts: { checkRunCountsByState: Array<{ state: CheckRunState, count: number }> | null, statusContextCountsByState: Array<{ state: StatusState, count: number }> | null } } | null } } | null> | null } } | null } | null };

export type PullRequestTimelinePageQueryVariables = Exact<{
  owner: string;
  name: string;
  number: number;
  after?: string | null | undefined;
}>;


export type PullRequestTimelinePageQuery = { repository: { pullRequest: { timelineItems: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<
          | { __typename: 'AddedToMergeQueueEvent' }
          | { __typename: 'AddedToProjectEvent' }
          | { __typename: 'AssignedEvent' }
          | { __typename: 'AutoMergeDisabledEvent' }
          | { __typename: 'AutoMergeEnabledEvent' }
          | { __typename: 'AutoRebaseEnabledEvent' }
          | { __typename: 'AutoSquashEnabledEvent' }
          | { __typename: 'AutomaticBaseChangeFailedEvent' }
          | { __typename: 'AutomaticBaseChangeSucceededEvent' }
          | { __typename: 'BaseRefChangedEvent', id: string, createdAt: string, previousRefName: string, currentRefName: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'BaseRefDeletedEvent' }
          | { __typename: 'BaseRefForcePushedEvent' }
          | { __typename: 'ClosedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'CommentDeletedEvent' }
          | { __typename: 'ConnectedEvent' }
          | { __typename: 'ConvertToDraftEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'ConvertedNoteToIssueEvent' }
          | { __typename: 'ConvertedToDiscussionEvent' }
          | { __typename: 'CrossReferencedEvent' }
          | { __typename: 'DemilestonedEvent' }
          | { __typename: 'DeployedEvent' }
          | { __typename: 'DeploymentEnvironmentChangedEvent' }
          | { __typename: 'DisconnectedEvent' }
          | { __typename: 'HeadRefDeletedEvent' }
          | { __typename: 'HeadRefForcePushedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, beforeCommit: { abbreviatedOid: string } | null, afterCommit: { abbreviatedOid: string } | null }
          | { __typename: 'HeadRefRestoredEvent' }
          | { __typename: 'IssueComment', id: string, createdAt: string, url: string, body: string, bodyHTML: string, viewerCanUpdate: boolean, viewerCanDelete: boolean, viewerCanReact: boolean, author:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, reactionGroups: Array<{ content: ReactionContent, viewerHasReacted: boolean, reactors: { totalCount: number } }> | null }
          | { __typename: 'LabeledEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, label: { name: string, color: string } }
          | { __typename: 'LockedEvent' }
          | { __typename: 'MarkedAsDuplicateEvent' }
          | { __typename: 'MentionedEvent' }
          | { __typename: 'MergedEvent', id: string, createdAt: string, mergeRefName: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, mergeCommit: { abbreviatedOid: string } | null }
          | { __typename: 'MilestonedEvent' }
          | { __typename: 'MovedColumnsInProjectEvent' }
          | { __typename: 'ParentIssueAddedEvent' }
          | { __typename: 'ParentIssueRemovedEvent' }
          | { __typename: 'PinnedEvent' }
          | { __typename: 'PullRequestCommit', id: string, commit: { oid: string, abbreviatedOid: string, messageHeadline: string, committedDate: string, url: string, author: { name: string | null, avatarUrl: string, user: { login: string } | null } | null } }
          | { __typename: 'PullRequestCommitCommentThread' }
          | { __typename: 'PullRequestReview', id: string, createdAt: string, submittedAt: string | null, url: string, state: PullRequestReviewState, body: string, bodyHTML: string, viewerCanUpdate: boolean, viewerCanReact: boolean, author:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, reactionGroups: Array<{ content: ReactionContent, viewerHasReacted: boolean, reactors: { totalCount: number } }> | null }
          | { __typename: 'PullRequestReviewThread' }
          | { __typename: 'PullRequestRevisionMarker' }
          | { __typename: 'ReadyForReviewEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'ReferencedEvent' }
          | { __typename: 'RemovedFromMergeQueueEvent' }
          | { __typename: 'RemovedFromProjectEvent' }
          | { __typename: 'RenamedTitleEvent', id: string, createdAt: string, previousTitle: string, currentTitle: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'ReopenedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null }
          | { __typename: 'ReviewDismissedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, dismissedReview: { author:
                | { login: string }
                | { login: string }
                | { login: string }
                | { login: string }
                | { login: string }
               | null } | null }
          | { __typename: 'ReviewRequestRemovedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, requestedReviewer:
              | { login: string }
              | { login: string }
              | { name: string, combinedSlug: string }
              | { login: string }
             | null }
          | { __typename: 'ReviewRequestedEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, requestedReviewer:
              | { login: string }
              | { login: string }
              | { name: string, combinedSlug: string }
              | { login: string }
             | null }
          | { __typename: 'SubIssueAddedEvent' }
          | { __typename: 'SubIssueRemovedEvent' }
          | { __typename: 'SubscribedEvent' }
          | { __typename: 'TransferredEvent' }
          | { __typename: 'UnassignedEvent' }
          | { __typename: 'UnlabeledEvent', id: string, createdAt: string, actor:
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
              | { login: string, avatarUrl: string, url: string }
             | null, label: { name: string, color: string } }
          | { __typename: 'UnlockedEvent' }
          | { __typename: 'UnmarkedAsDuplicateEvent' }
          | { __typename: 'UnpinnedEvent' }
          | { __typename: 'UnsubscribedEvent' }
          | { __typename: 'UserBlockedEvent' }
         | null> | null } } | null } | null };

export type ReviewThreadDetailPageQueryVariables = Exact<{
  owner: string;
  name: string;
  number: number;
  after?: string | null | undefined;
}>;


export type ReviewThreadDetailPageQuery = { repository: { pullRequest: { reviewThreads: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ id: string, isResolved: boolean, isOutdated: boolean, path: string, line: number | null, originalLine: number | null, startLine: number | null, originalStartLine: number | null, diffSide: DiffSide, startDiffSide: DiffSide | null, subjectType: PullRequestReviewThreadSubjectType, viewerCanReply: boolean, viewerCanResolve: boolean, viewerCanUnresolve: boolean, comments: { totalCount: number, nodes: Array<{ id: string, createdAt: string, url: string, body: string, bodyHTML: string, state: PullRequestReviewCommentState, diffHunk: string, viewerCanUpdate: boolean, viewerCanDelete: boolean, viewerCanReact: boolean, author:
                | { login: string, avatarUrl: string, url: string }
                | { login: string, avatarUrl: string, url: string }
                | { login: string, avatarUrl: string, url: string }
                | { login: string, avatarUrl: string, url: string }
                | { login: string, avatarUrl: string, url: string }
               | null, pullRequestReview: { id: string } | null, reactionGroups: Array<{ content: ReactionContent, viewerHasReacted: boolean, reactors: { totalCount: number } }> | null } | null> | null } } | null> | null } } | null } | null };

export type PullRequestCommitsQueryVariables = Exact<{
  owner: string;
  name: string;
  number: number;
  after?: string | null | undefined;
}>;


export type PullRequestCommitsQuery = { repository: { pullRequest: { commits: { totalCount: number, pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ commit: { oid: string, abbreviatedOid: string, messageHeadline: string, committedDate: string, url: string, author: { name: string | null, avatarUrl: string, user: { login: string } | null } | null } } | null> | null } } | null } | null };

export type PullRequestViewedFilesQueryVariables = Exact<{
  owner: string;
  name: string;
  number: number;
  after?: string | null | undefined;
}>;


export type PullRequestViewedFilesQuery = { repository: { pullRequest: { files: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ path: string, viewerViewedState: FileViewedState } | null> | null } | null } | null } | null };

export type AddPendingReviewMutationVariables = Exact<{
  pullRequestId: string | number;
  commitOID?: string | null | undefined;
}>;


export type AddPendingReviewMutation = { addPullRequestReview: { pullRequestReview: { id: string } | null } | null };

export type AddReviewThreadMutationVariables = Exact<{
  pullRequestReviewId: string | number;
  path: string;
  body: string;
  subjectType: PullRequestReviewThreadSubjectType;
  line?: number | null | undefined;
  side?: DiffSide | null | undefined;
  startLine?: number | null | undefined;
  startSide?: DiffSide | null | undefined;
}>;


export type AddReviewThreadMutation = { addPullRequestReviewThread: { thread: { id: string } | null } | null };

export type SubmitReviewMutationVariables = Exact<{
  pullRequestReviewId: string | number;
  event: PullRequestReviewEvent;
  body?: string | null | undefined;
}>;


export type SubmitReviewMutation = { submitPullRequestReview: { pullRequestReview: { id: string } | null } | null };

export type AddReviewMutationVariables = Exact<{
  pullRequestId: string | number;
  commitOID?: string | null | undefined;
  event: PullRequestReviewEvent;
  body?: string | null | undefined;
}>;


export type AddReviewMutation = { addPullRequestReview: { pullRequestReview: { id: string } | null } | null };

export type DeleteReviewMutationVariables = Exact<{
  pullRequestReviewId: string | number;
}>;


export type DeleteReviewMutation = { deletePullRequestReview: { pullRequestReview: { id: string } | null } | null };

export type AddCommentMutationVariables = Exact<{
  subjectId: string | number;
  body: string;
}>;


export type AddCommentMutation = { addComment: { commentEdge: { node: { id: string } | null } | null } | null };

export type AddThreadReplyMutationVariables = Exact<{
  threadId: string | number;
  body: string;
  pullRequestReviewId?: string | number | null | undefined;
}>;


export type AddThreadReplyMutation = { addPullRequestReviewThreadReply: { comment: { id: string } | null } | null };

export type ResolveThreadMutationVariables = Exact<{
  threadId: string | number;
}>;


export type ResolveThreadMutation = { resolveReviewThread: { thread: { id: string } | null } | null };

export type UnresolveThreadMutationVariables = Exact<{
  threadId: string | number;
}>;


export type UnresolveThreadMutation = { unresolveReviewThread: { thread: { id: string } | null } | null };

export type UpdateReviewCommentMutationVariables = Exact<{
  id: string | number;
  body: string;
}>;


export type UpdateReviewCommentMutation = { updatePullRequestReviewComment: { pullRequestReviewComment: { id: string } | null } | null };

export type DeleteReviewCommentMutationVariables = Exact<{
  id: string | number;
}>;


export type DeleteReviewCommentMutation = { deletePullRequestReviewComment: { pullRequestReview: { id: string } | null } | null };

export type UpdateIssueCommentMutationVariables = Exact<{
  id: string | number;
  body: string;
}>;


export type UpdateIssueCommentMutation = { updateIssueComment: { issueComment: { id: string } | null } | null };

export type DeleteIssueCommentMutationVariables = Exact<{
  id: string | number;
}>;


export type DeleteIssueCommentMutation = { deleteIssueComment: { clientMutationId: string | null } | null };

export type UpdateReviewMutationVariables = Exact<{
  id: string | number;
  body: string;
}>;


export type UpdateReviewMutation = { updatePullRequestReview: { pullRequestReview: { id: string } | null } | null };

export type AddReactionMutationVariables = Exact<{
  subjectId: string | number;
  content: ReactionContent;
}>;


export type AddReactionMutation = { addReaction: { reaction: { content: ReactionContent } | null } | null };

export type RemoveReactionMutationVariables = Exact<{
  subjectId: string | number;
  content: ReactionContent;
}>;


export type RemoveReactionMutation = { removeReaction: { reaction: { content: ReactionContent } | null } | null };

export type MarkFileViewedMutationVariables = Exact<{
  pullRequestId: string | number;
  path: string;
}>;


export type MarkFileViewedMutation = { markFileAsViewed: { clientMutationId: string | null } | null };

export type UnmarkFileViewedMutationVariables = Exact<{
  pullRequestId: string | number;
  path: string;
}>;


export type UnmarkFileViewedMutation = { unmarkFileAsViewed: { clientMutationId: string | null } | null };

export type DismissReviewMutationVariables = Exact<{
  id: string | number;
  message: string;
}>;


export type DismissReviewMutation = { dismissPullRequestReview: { pullRequestReview: { id: string } | null } | null };

export type SuggestionTreeQueryVariables = Exact<{
  owner: string;
  name: string;
  commit: string;
  dir: string;
  nested: boolean;
}>;


export type SuggestionTreeQuery = { repository: { commit:
      | { tree: { oid: string, entries: Array<{ name: string, mode: number }> | null } }
      | Record<PropertyKey, never>
     | null, dir?:
      | { entries: Array<{ name: string, mode: number }> | null }
      | Record<PropertyKey, never>
     | null } | null };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const ChangeProbeHitsFragmentDoc = new TypedDocumentString(`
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
    `, {"fragmentName":"ChangeProbeHits"}) as unknown as TypedDocumentString<ChangeProbeHitsFragment, unknown>;
export const ReviewThreadPageFragmentDoc = new TypedDocumentString(`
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
    `, {"fragmentName":"ReviewThreadPage"}) as unknown as TypedDocumentString<ReviewThreadPageFragment, unknown>;
export const PullDetailFieldsFragmentDoc = new TypedDocumentString(`
    fragment PullDetailFields on PullRequest {
  number
  title
  url
  body
  updatedAt
  mergeable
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
    `, {"fragmentName":"PullDetailFields"}) as unknown as TypedDocumentString<PullDetailFieldsFragment, unknown>;
export const OutstandingWorkFragmentDoc = new TypedDocumentString(`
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
  isDraft
  headRefOid
  latestOpinionatedReviews(first: 100) {
    nodes {
      state
      author {
        login
      }
    }
  }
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
  ...PullDetailFields @include(if: $withDetails)
}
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
fragment PullDetailFields on PullRequest {
  number
  title
  url
  body
  updatedAt
  mergeable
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
}`, {"fragmentName":"OutstandingWork"}) as unknown as TypedDocumentString<OutstandingWorkFragment, unknown>;
export const ActorFieldsFragmentDoc = new TypedDocumentString(`
    fragment ActorFields on Actor {
  login
  avatarUrl(size: 40)
  url
}
    `, {"fragmentName":"ActorFields"}) as unknown as TypedDocumentString<ActorFieldsFragment, unknown>;
export const ReactionGroupFieldsFragmentDoc = new TypedDocumentString(`
    fragment ReactionGroupFields on ReactionGroup {
  content
  viewerHasReacted
  reactors {
    totalCount
  }
}
    `, {"fragmentName":"ReactionGroupFields"}) as unknown as TypedDocumentString<ReactionGroupFieldsFragment, unknown>;
export const PullCommitFieldsFragmentDoc = new TypedDocumentString(`
    fragment PullCommitFields on Commit {
  oid
  abbreviatedOid
  messageHeadline
  committedDate
  url
  author {
    name
    avatarUrl(size: 40)
    user {
      login
    }
  }
}
    `, {"fragmentName":"PullCommitFields"}) as unknown as TypedDocumentString<PullCommitFieldsFragment, unknown>;
export const RequestedReviewerFieldsFragmentDoc = new TypedDocumentString(`
    fragment RequestedReviewerFields on RequestedReviewer {
  ... on User {
    login
  }
  ... on Bot {
    login
  }
  ... on Mannequin {
    login
  }
  ... on Team {
    name
    combinedSlug
  }
}
    `, {"fragmentName":"RequestedReviewerFields"}) as unknown as TypedDocumentString<RequestedReviewerFieldsFragment, unknown>;
export const TimelinePageFragmentDoc = new TypedDocumentString(`
    fragment TimelinePage on PullRequestTimelineItemsConnection {
  pageInfo {
    hasNextPage
    endCursor
  }
  nodes {
    __typename
    ... on IssueComment {
      id
      createdAt
      url
      body
      bodyHTML
      author {
        ...ActorFields
      }
      viewerCanUpdate
      viewerCanDelete
      viewerCanReact
      reactionGroups {
        ...ReactionGroupFields
      }
    }
    ... on PullRequestReview {
      id
      createdAt
      submittedAt
      url
      state
      body
      bodyHTML
      author {
        ...ActorFields
      }
      viewerCanUpdate
      viewerCanReact
      reactionGroups {
        ...ReactionGroupFields
      }
    }
    ... on PullRequestCommit {
      id
      commit {
        ...PullCommitFields
      }
    }
    ... on HeadRefForcePushedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      beforeCommit {
        abbreviatedOid
      }
      afterCommit {
        abbreviatedOid
      }
    }
    ... on ReviewRequestedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      requestedReviewer {
        ...RequestedReviewerFields
      }
    }
    ... on ReviewRequestRemovedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      requestedReviewer {
        ...RequestedReviewerFields
      }
    }
    ... on ReviewDismissedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      dismissedReview: review {
        author {
          login
        }
      }
    }
    ... on LabeledEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      label {
        name
        color
      }
    }
    ... on UnlabeledEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      label {
        name
        color
      }
    }
    ... on RenamedTitleEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      previousTitle
      currentTitle
    }
    ... on BaseRefChangedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      previousRefName
      currentRefName
    }
    ... on ReadyForReviewEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on ConvertToDraftEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on ClosedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on ReopenedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on MergedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      mergeRefName
      mergeCommit: commit {
        abbreviatedOid
      }
    }
  }
}
    fragment ActorFields on Actor {
  login
  avatarUrl(size: 40)
  url
}
fragment ReactionGroupFields on ReactionGroup {
  content
  viewerHasReacted
  reactors {
    totalCount
  }
}
fragment RequestedReviewerFields on RequestedReviewer {
  ... on User {
    login
  }
  ... on Bot {
    login
  }
  ... on Mannequin {
    login
  }
  ... on Team {
    name
    combinedSlug
  }
}
fragment PullCommitFields on Commit {
  oid
  abbreviatedOid
  messageHeadline
  committedDate
  url
  author {
    name
    avatarUrl(size: 40)
    user {
      login
    }
  }
}`, {"fragmentName":"TimelinePage"}) as unknown as TypedDocumentString<TimelinePageFragment, unknown>;
export const ReviewThreadDetailPageFragmentDoc = new TypedDocumentString(`
    fragment ReviewThreadDetailPage on PullRequestReviewThreadConnection {
  pageInfo {
    hasNextPage
    endCursor
  }
  nodes {
    id
    isResolved
    isOutdated
    path
    line
    originalLine
    startLine
    originalStartLine
    diffSide
    startDiffSide
    subjectType
    viewerCanReply
    viewerCanResolve
    viewerCanUnresolve
    comments(first: 100) {
      totalCount
      nodes {
        id
        createdAt
        url
        body
        bodyHTML
        state
        diffHunk
        author {
          ...ActorFields
        }
        pullRequestReview {
          id
        }
        viewerCanUpdate
        viewerCanDelete
        viewerCanReact
        reactionGroups {
          ...ReactionGroupFields
        }
      }
    }
  }
}
    fragment ActorFields on Actor {
  login
  avatarUrl(size: 40)
  url
}
fragment ReactionGroupFields on ReactionGroup {
  content
  viewerHasReacted
  reactors {
    totalCount
  }
}`, {"fragmentName":"ReviewThreadDetailPage"}) as unknown as TypedDocumentString<ReviewThreadDetailPageFragment, unknown>;
export const HeadChecksFragmentDoc = new TypedDocumentString(`
    fragment HeadChecks on PullRequest {
  headCommit: commits(last: 1) {
    nodes {
      commit {
        oid
        statusCheckRollup {
          state
          contexts(first: 1) {
            checkRunCountsByState {
              state
              count
            }
            statusContextCountsByState {
              state
              count
            }
          }
        }
      }
    }
  }
}
    `, {"fragmentName":"HeadChecks"}) as unknown as TypedDocumentString<HeadChecksFragment, unknown>;
export const PullRequestManageFieldsFragmentDoc = new TypedDocumentString(`
    fragment PullRequestManageFields on PullRequest {
  viewerCanUpdate
  viewerCanEditFiles
  viewerCanUpdateBranch
  viewerCanEnableAutoMerge
  viewerCanDisableAutoMerge
  viewerCanClose
  viewerCanReopen
  isMergeQueueEnabled
  baseRepository {
    mergeCommitAllowed
    squashMergeAllowed
    rebaseMergeAllowed
    viewerDefaultMergeMethod
  }
}
    `, {"fragmentName":"PullRequestManageFields"}) as unknown as TypedDocumentString<PullRequestManageFieldsFragment, unknown>;
export const PullRequestProbeFieldsFragmentDoc = new TypedDocumentString(`
    fragment PullRequestProbeFields on PullRequest {
  updatedAt
  state
  isDraft
  headRefOid
  mergeable
  mergeStateStatus
  reviewDecision
  mergeQueueEntry {
    position
  }
  headCommit: commits(last: 1) {
    nodes {
      commit {
        statusCheckRollup {
          state
        }
      }
    }
  }
}
    `, {"fragmentName":"PullRequestProbeFields"}) as unknown as TypedDocumentString<PullRequestProbeFieldsFragment, unknown>;
export const CommitChecksDocument = new TypedDocumentString(`
    query CommitChecks($owner: String!, $name: String!, $oid: GitObjectID!, $number: Int!, $after: String) {
  repository(owner: $owner, name: $name) {
    object(oid: $oid) {
      ... on Commit {
        statusCheckRollup {
          state
          contexts(first: 50, after: $after) {
            pageInfo {
              hasNextPage
              endCursor
            }
            nodes {
              __typename
              ... on CheckRun {
                id
                databaseId
                name
                status
                conclusion
                detailsUrl
                url
                startedAt
                completedAt
                title
                summary
                isRequired(pullRequestNumber: $number)
                checkSuite {
                  app {
                    name
                  }
                  workflowRun {
                    workflow {
                      name
                    }
                  }
                }
                annotations(first: 50) {
                  totalCount
                  nodes {
                    annotationLevel
                    path
                    location {
                      start {
                        line
                      }
                      end {
                        line
                      }
                    }
                    title
                    message
                    rawDetails
                    blobUrl
                  }
                }
              }
              ... on StatusContext {
                id
                context
                state
                description
                targetUrl
                createdAt
                isRequired(pullRequestNumber: $number)
                creator {
                  login
                }
              }
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<CommitChecksQuery, CommitChecksQueryVariables>;
export const ChangeProbeDocument = new TypedDocumentString(`
    query ChangeProbe($mine: String!, $requested: String!, $reviewed: String!, $withMine: Boolean!, $withRequested: Boolean!, $withReviewed: Boolean!) {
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
}`) as unknown as TypedDocumentString<ChangeProbeQuery, ChangeProbeQueryVariables>;
export const ReviewThreadsPageDocument = new TypedDocumentString(`
    query ReviewThreadsPage($owner: String!, $name: String!, $number: Int!, $after: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      reviewThreads(first: 100, after: $after) {
        ...ReviewThreadPage
      }
    }
  }
}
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
}`) as unknown as TypedDocumentString<ReviewThreadsPageQuery, ReviewThreadsPageQueryVariables>;
export const LandingStateDocument = new TypedDocumentString(`
    query LandingState($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      id
      number
      title
      state
      isDraft
      baseRefName
      headRefOid
      mergeable
      mergeStateStatus
      mergeQueueEntry {
        position
      }
      autoMergeRequest {
        mergeMethod
      }
      reviewThreads(first: 100) {
        nodes {
          isResolved
        }
      }
      ...PullRequestManageFields
    }
  }
}
    fragment PullRequestManageFields on PullRequest {
  viewerCanUpdate
  viewerCanEditFiles
  viewerCanUpdateBranch
  viewerCanEnableAutoMerge
  viewerCanDisableAutoMerge
  viewerCanClose
  viewerCanReopen
  isMergeQueueEnabled
  baseRepository {
    mergeCommitAllowed
    squashMergeAllowed
    rebaseMergeAllowed
    viewerDefaultMergeMethod
  }
}`) as unknown as TypedDocumentString<LandingStateQuery, LandingStateQueryVariables>;
export const PullRequestMergeTextDocument = new TypedDocumentString(`
    query PullRequestMergeText($owner: String!, $name: String!, $number: Int!, $method: PullRequestMergeMethod!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      viewerMergeHeadlineText(mergeType: $method)
      viewerMergeBodyText(mergeType: $method)
    }
  }
}
    `) as unknown as TypedDocumentString<PullRequestMergeTextQuery, PullRequestMergeTextQueryVariables>;
export const MergePullRequestDocument = new TypedDocumentString(`
    mutation MergePullRequest($pullRequestId: ID!, $mergeMethod: PullRequestMergeMethod!, $commitHeadline: String, $commitBody: String, $expectedHeadOid: GitObjectID!) {
  mergePullRequest(
    input: {
      pullRequestId: $pullRequestId
      mergeMethod: $mergeMethod
      commitHeadline: $commitHeadline
      commitBody: $commitBody
      expectedHeadOid: $expectedHeadOid
    }
  ) {
    pullRequest {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<MergePullRequestMutation, MergePullRequestMutationVariables>;
export const EnableAutoMergeDocument = new TypedDocumentString(`
    mutation EnableAutoMerge($pullRequestId: ID!, $mergeMethod: PullRequestMergeMethod, $commitHeadline: String, $commitBody: String, $expectedHeadOid: GitObjectID!) {
  enablePullRequestAutoMerge(
    input: {
      pullRequestId: $pullRequestId
      mergeMethod: $mergeMethod
      commitHeadline: $commitHeadline
      commitBody: $commitBody
      expectedHeadOid: $expectedHeadOid
    }
  ) {
    pullRequest {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<EnableAutoMergeMutation, EnableAutoMergeMutationVariables>;
export const DisableAutoMergeDocument = new TypedDocumentString(`
    mutation DisableAutoMerge($pullRequestId: ID!) {
  disablePullRequestAutoMerge(input: { pullRequestId: $pullRequestId }) {
    pullRequest {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<DisableAutoMergeMutation, DisableAutoMergeMutationVariables>;
export const EnqueuePullRequestDocument = new TypedDocumentString(`
    mutation EnqueuePullRequest($pullRequestId: ID!, $expectedHeadOid: GitObjectID!) {
  enqueuePullRequest(
    input: { pullRequestId: $pullRequestId, expectedHeadOid: $expectedHeadOid }
  ) {
    mergeQueueEntry {
      position
    }
  }
}
    `) as unknown as TypedDocumentString<EnqueuePullRequestMutation, EnqueuePullRequestMutationVariables>;
export const DequeuePullRequestDocument = new TypedDocumentString(`
    mutation DequeuePullRequest($pullRequestId: ID!) {
  dequeuePullRequest(input: { id: $pullRequestId }) {
    mergeQueueEntry {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<DequeuePullRequestMutation, DequeuePullRequestMutationVariables>;
export const UpdatePullRequestBranchDocument = new TypedDocumentString(`
    mutation UpdatePullRequestBranch($pullRequestId: ID!, $expectedHeadOid: GitObjectID!, $updateMethod: PullRequestBranchUpdateMethod!) {
  updatePullRequestBranch(
    input: {
      pullRequestId: $pullRequestId
      expectedHeadOid: $expectedHeadOid
      updateMethod: $updateMethod
    }
  ) {
    pullRequest {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<UpdatePullRequestBranchMutation, UpdatePullRequestBranchMutationVariables>;
export const MarkReadyForReviewDocument = new TypedDocumentString(`
    mutation MarkReadyForReview($pullRequestId: ID!) {
  markPullRequestReadyForReview(input: { pullRequestId: $pullRequestId }) {
    pullRequest {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<MarkReadyForReviewMutation, MarkReadyForReviewMutationVariables>;
export const ConvertToDraftDocument = new TypedDocumentString(`
    mutation ConvertToDraft($pullRequestId: ID!) {
  convertPullRequestToDraft(input: { pullRequestId: $pullRequestId }) {
    pullRequest {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<ConvertToDraftMutation, ConvertToDraftMutationVariables>;
export const ClosePullRequestDocument = new TypedDocumentString(`
    mutation ClosePullRequest($pullRequestId: ID!) {
  closePullRequest(input: { pullRequestId: $pullRequestId }) {
    pullRequest {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<ClosePullRequestMutation, ClosePullRequestMutationVariables>;
export const UpdatePullRequestDocument = new TypedDocumentString(`
    mutation UpdatePullRequest($pullRequestId: ID!, $title: String, $body: String) {
  updatePullRequest(
    input: { pullRequestId: $pullRequestId, title: $title, body: $body }
  ) {
    pullRequest {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<UpdatePullRequestMutation, UpdatePullRequestMutationVariables>;
export const ReopenPullRequestDocument = new TypedDocumentString(`
    mutation ReopenPullRequest($pullRequestId: ID!) {
  reopenPullRequest(input: { pullRequestId: $pullRequestId }) {
    pullRequest {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<ReopenPullRequestMutation, ReopenPullRequestMutationVariables>;
export const AssignableUsersDocument = new TypedDocumentString(`
    query AssignableUsers($owner: String!, $name: String!, $query: String) {
  repository(owner: $owner, name: $name) {
    assignableUsers(first: 30, query: $query) {
      nodes {
        id
        login
        avatarUrl(size: 40)
      }
    }
  }
}
    `) as unknown as TypedDocumentString<AssignableUsersQuery, AssignableUsersQueryVariables>;
export const PullRequestProbeDocument = new TypedDocumentString(`
    query PullRequestProbe($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      ...PullRequestProbeFields
    }
  }
}
    fragment PullRequestProbeFields on PullRequest {
  updatedAt
  state
  isDraft
  headRefOid
  mergeable
  mergeStateStatus
  reviewDecision
  mergeQueueEntry {
    position
  }
  headCommit: commits(last: 1) {
    nodes {
      commit {
        statusCheckRollup {
          state
        }
      }
    }
  }
}`) as unknown as TypedDocumentString<PullRequestProbeQuery, PullRequestProbeQueryVariables>;
export const PullRequestDetailDocument = new TypedDocumentString(`
    query PullRequestDetail($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      id
      number
      title
      url
      state
      isDraft
      createdAt
      updatedAt
      author {
        ...ActorFields
      }
      baseRefName
      baseRefOid
      headRefName
      headRepositoryOwner {
        login
      }
      isCrossRepository
      body
      bodyHTML
      viewerCanReact
      reactionGroups {
        ...ReactionGroupFields
      }
      ...PullRequestManageFields
      ...PullRequestProbeFields
      ...HeadChecks
      autoMergeRequest {
        mergeMethod
        enabledBy {
          login
        }
      }
      mergeQueueEntry {
        position
        state
      }
      reviewRequests(first: 50) {
        nodes {
          requestedReviewer {
            ...RequestedReviewerFields
          }
        }
      }
      latestReviews(first: 50) {
        nodes {
          id
          state
          submittedAt
          author {
            ...ActorFields
          }
        }
      }
      closingIssuesReferences(first: 20) {
        nodes {
          number
          title
          url
          state
          repository {
            nameWithOwner
          }
        }
      }
      changedFiles
      additions
      deletions
      commits {
        totalCount
      }
      viewerDidAuthor
      pendingReview: reviews(first: 1, states: [PENDING]) {
        nodes {
          id
          comments {
            totalCount
          }
        }
      }
      viewerLatestReview {
        submittedAt
        commit {
          oid
        }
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
      reviewThreads(first: 100) {
        ...ReviewThreadDetailPage
      }
      timelineItems(
        first: 100
        itemTypes: [
          ISSUE_COMMENT
          PULL_REQUEST_REVIEW
          PULL_REQUEST_COMMIT
          HEAD_REF_FORCE_PUSHED_EVENT
          REVIEW_REQUESTED_EVENT
          REVIEW_REQUEST_REMOVED_EVENT
          REVIEW_DISMISSED_EVENT
          LABELED_EVENT
          UNLABELED_EVENT
          RENAMED_TITLE_EVENT
          BASE_REF_CHANGED_EVENT
          READY_FOR_REVIEW_EVENT
          CONVERT_TO_DRAFT_EVENT
          CLOSED_EVENT
          REOPENED_EVENT
          MERGED_EVENT
        ]
      ) {
        ...TimelinePage
      }
    }
  }
}
    fragment ActorFields on Actor {
  login
  avatarUrl(size: 40)
  url
}
fragment ReactionGroupFields on ReactionGroup {
  content
  viewerHasReacted
  reactors {
    totalCount
  }
}
fragment RequestedReviewerFields on RequestedReviewer {
  ... on User {
    login
  }
  ... on Bot {
    login
  }
  ... on Mannequin {
    login
  }
  ... on Team {
    name
    combinedSlug
  }
}
fragment PullCommitFields on Commit {
  oid
  abbreviatedOid
  messageHeadline
  committedDate
  url
  author {
    name
    avatarUrl(size: 40)
    user {
      login
    }
  }
}
fragment TimelinePage on PullRequestTimelineItemsConnection {
  pageInfo {
    hasNextPage
    endCursor
  }
  nodes {
    __typename
    ... on IssueComment {
      id
      createdAt
      url
      body
      bodyHTML
      author {
        ...ActorFields
      }
      viewerCanUpdate
      viewerCanDelete
      viewerCanReact
      reactionGroups {
        ...ReactionGroupFields
      }
    }
    ... on PullRequestReview {
      id
      createdAt
      submittedAt
      url
      state
      body
      bodyHTML
      author {
        ...ActorFields
      }
      viewerCanUpdate
      viewerCanReact
      reactionGroups {
        ...ReactionGroupFields
      }
    }
    ... on PullRequestCommit {
      id
      commit {
        ...PullCommitFields
      }
    }
    ... on HeadRefForcePushedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      beforeCommit {
        abbreviatedOid
      }
      afterCommit {
        abbreviatedOid
      }
    }
    ... on ReviewRequestedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      requestedReviewer {
        ...RequestedReviewerFields
      }
    }
    ... on ReviewRequestRemovedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      requestedReviewer {
        ...RequestedReviewerFields
      }
    }
    ... on ReviewDismissedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      dismissedReview: review {
        author {
          login
        }
      }
    }
    ... on LabeledEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      label {
        name
        color
      }
    }
    ... on UnlabeledEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      label {
        name
        color
      }
    }
    ... on RenamedTitleEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      previousTitle
      currentTitle
    }
    ... on BaseRefChangedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      previousRefName
      currentRefName
    }
    ... on ReadyForReviewEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on ConvertToDraftEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on ClosedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on ReopenedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on MergedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      mergeRefName
      mergeCommit: commit {
        abbreviatedOid
      }
    }
  }
}
fragment ReviewThreadDetailPage on PullRequestReviewThreadConnection {
  pageInfo {
    hasNextPage
    endCursor
  }
  nodes {
    id
    isResolved
    isOutdated
    path
    line
    originalLine
    startLine
    originalStartLine
    diffSide
    startDiffSide
    subjectType
    viewerCanReply
    viewerCanResolve
    viewerCanUnresolve
    comments(first: 100) {
      totalCount
      nodes {
        id
        createdAt
        url
        body
        bodyHTML
        state
        diffHunk
        author {
          ...ActorFields
        }
        pullRequestReview {
          id
        }
        viewerCanUpdate
        viewerCanDelete
        viewerCanReact
        reactionGroups {
          ...ReactionGroupFields
        }
      }
    }
  }
}
fragment HeadChecks on PullRequest {
  headCommit: commits(last: 1) {
    nodes {
      commit {
        oid
        statusCheckRollup {
          state
          contexts(first: 1) {
            checkRunCountsByState {
              state
              count
            }
            statusContextCountsByState {
              state
              count
            }
          }
        }
      }
    }
  }
}
fragment PullRequestManageFields on PullRequest {
  viewerCanUpdate
  viewerCanEditFiles
  viewerCanUpdateBranch
  viewerCanEnableAutoMerge
  viewerCanDisableAutoMerge
  viewerCanClose
  viewerCanReopen
  isMergeQueueEnabled
  baseRepository {
    mergeCommitAllowed
    squashMergeAllowed
    rebaseMergeAllowed
    viewerDefaultMergeMethod
  }
}
fragment PullRequestProbeFields on PullRequest {
  updatedAt
  state
  isDraft
  headRefOid
  mergeable
  mergeStateStatus
  reviewDecision
  mergeQueueEntry {
    position
  }
  headCommit: commits(last: 1) {
    nodes {
      commit {
        statusCheckRollup {
          state
        }
      }
    }
  }
}`) as unknown as TypedDocumentString<PullRequestDetailQuery, PullRequestDetailQueryVariables>;
export const PullRequestTimelinePageDocument = new TypedDocumentString(`
    query PullRequestTimelinePage($owner: String!, $name: String!, $number: Int!, $after: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      timelineItems(
        first: 100
        after: $after
        itemTypes: [
          ISSUE_COMMENT
          PULL_REQUEST_REVIEW
          PULL_REQUEST_COMMIT
          HEAD_REF_FORCE_PUSHED_EVENT
          REVIEW_REQUESTED_EVENT
          REVIEW_REQUEST_REMOVED_EVENT
          REVIEW_DISMISSED_EVENT
          LABELED_EVENT
          UNLABELED_EVENT
          RENAMED_TITLE_EVENT
          BASE_REF_CHANGED_EVENT
          READY_FOR_REVIEW_EVENT
          CONVERT_TO_DRAFT_EVENT
          CLOSED_EVENT
          REOPENED_EVENT
          MERGED_EVENT
        ]
      ) {
        ...TimelinePage
      }
    }
  }
}
    fragment ActorFields on Actor {
  login
  avatarUrl(size: 40)
  url
}
fragment ReactionGroupFields on ReactionGroup {
  content
  viewerHasReacted
  reactors {
    totalCount
  }
}
fragment RequestedReviewerFields on RequestedReviewer {
  ... on User {
    login
  }
  ... on Bot {
    login
  }
  ... on Mannequin {
    login
  }
  ... on Team {
    name
    combinedSlug
  }
}
fragment PullCommitFields on Commit {
  oid
  abbreviatedOid
  messageHeadline
  committedDate
  url
  author {
    name
    avatarUrl(size: 40)
    user {
      login
    }
  }
}
fragment TimelinePage on PullRequestTimelineItemsConnection {
  pageInfo {
    hasNextPage
    endCursor
  }
  nodes {
    __typename
    ... on IssueComment {
      id
      createdAt
      url
      body
      bodyHTML
      author {
        ...ActorFields
      }
      viewerCanUpdate
      viewerCanDelete
      viewerCanReact
      reactionGroups {
        ...ReactionGroupFields
      }
    }
    ... on PullRequestReview {
      id
      createdAt
      submittedAt
      url
      state
      body
      bodyHTML
      author {
        ...ActorFields
      }
      viewerCanUpdate
      viewerCanReact
      reactionGroups {
        ...ReactionGroupFields
      }
    }
    ... on PullRequestCommit {
      id
      commit {
        ...PullCommitFields
      }
    }
    ... on HeadRefForcePushedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      beforeCommit {
        abbreviatedOid
      }
      afterCommit {
        abbreviatedOid
      }
    }
    ... on ReviewRequestedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      requestedReviewer {
        ...RequestedReviewerFields
      }
    }
    ... on ReviewRequestRemovedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      requestedReviewer {
        ...RequestedReviewerFields
      }
    }
    ... on ReviewDismissedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      dismissedReview: review {
        author {
          login
        }
      }
    }
    ... on LabeledEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      label {
        name
        color
      }
    }
    ... on UnlabeledEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      label {
        name
        color
      }
    }
    ... on RenamedTitleEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      previousTitle
      currentTitle
    }
    ... on BaseRefChangedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      previousRefName
      currentRefName
    }
    ... on ReadyForReviewEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on ConvertToDraftEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on ClosedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on ReopenedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
    }
    ... on MergedEvent {
      id
      createdAt
      actor {
        ...ActorFields
      }
      mergeRefName
      mergeCommit: commit {
        abbreviatedOid
      }
    }
  }
}`) as unknown as TypedDocumentString<PullRequestTimelinePageQuery, PullRequestTimelinePageQueryVariables>;
export const ReviewThreadDetailPageDocument = new TypedDocumentString(`
    query ReviewThreadDetailPage($owner: String!, $name: String!, $number: Int!, $after: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      reviewThreads(first: 100, after: $after) {
        ...ReviewThreadDetailPage
      }
    }
  }
}
    fragment ActorFields on Actor {
  login
  avatarUrl(size: 40)
  url
}
fragment ReactionGroupFields on ReactionGroup {
  content
  viewerHasReacted
  reactors {
    totalCount
  }
}
fragment ReviewThreadDetailPage on PullRequestReviewThreadConnection {
  pageInfo {
    hasNextPage
    endCursor
  }
  nodes {
    id
    isResolved
    isOutdated
    path
    line
    originalLine
    startLine
    originalStartLine
    diffSide
    startDiffSide
    subjectType
    viewerCanReply
    viewerCanResolve
    viewerCanUnresolve
    comments(first: 100) {
      totalCount
      nodes {
        id
        createdAt
        url
        body
        bodyHTML
        state
        diffHunk
        author {
          ...ActorFields
        }
        pullRequestReview {
          id
        }
        viewerCanUpdate
        viewerCanDelete
        viewerCanReact
        reactionGroups {
          ...ReactionGroupFields
        }
      }
    }
  }
}`) as unknown as TypedDocumentString<ReviewThreadDetailPageQuery, ReviewThreadDetailPageQueryVariables>;
export const PullRequestCommitsDocument = new TypedDocumentString(`
    query PullRequestCommits($owner: String!, $name: String!, $number: Int!, $after: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      commits(first: 100, after: $after) {
        totalCount
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          commit {
            ...PullCommitFields
          }
        }
      }
    }
  }
}
    fragment PullCommitFields on Commit {
  oid
  abbreviatedOid
  messageHeadline
  committedDate
  url
  author {
    name
    avatarUrl(size: 40)
    user {
      login
    }
  }
}`) as unknown as TypedDocumentString<PullRequestCommitsQuery, PullRequestCommitsQueryVariables>;
export const PullRequestViewedFilesDocument = new TypedDocumentString(`
    query PullRequestViewedFiles($owner: String!, $name: String!, $number: Int!, $after: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      files(first: 100, after: $after) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          path
          viewerViewedState
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PullRequestViewedFilesQuery, PullRequestViewedFilesQueryVariables>;
export const AddPendingReviewDocument = new TypedDocumentString(`
    mutation AddPendingReview($pullRequestId: ID!, $commitOID: GitObjectID) {
  addPullRequestReview(
    input: { pullRequestId: $pullRequestId, commitOID: $commitOID }
  ) {
    pullRequestReview {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<AddPendingReviewMutation, AddPendingReviewMutationVariables>;
export const AddReviewThreadDocument = new TypedDocumentString(`
    mutation AddReviewThread($pullRequestReviewId: ID!, $path: String!, $body: String!, $subjectType: PullRequestReviewThreadSubjectType!, $line: Int, $side: DiffSide, $startLine: Int, $startSide: DiffSide) {
  addPullRequestReviewThread(
    input: {
      pullRequestReviewId: $pullRequestReviewId
      path: $path
      body: $body
      subjectType: $subjectType
      line: $line
      side: $side
      startLine: $startLine
      startSide: $startSide
    }
  ) {
    thread {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<AddReviewThreadMutation, AddReviewThreadMutationVariables>;
export const SubmitReviewDocument = new TypedDocumentString(`
    mutation SubmitReview($pullRequestReviewId: ID!, $event: PullRequestReviewEvent!, $body: String) {
  submitPullRequestReview(
    input: { pullRequestReviewId: $pullRequestReviewId, event: $event, body: $body }
  ) {
    pullRequestReview {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<SubmitReviewMutation, SubmitReviewMutationVariables>;
export const AddReviewDocument = new TypedDocumentString(`
    mutation AddReview($pullRequestId: ID!, $commitOID: GitObjectID, $event: PullRequestReviewEvent!, $body: String) {
  addPullRequestReview(
    input: {
      pullRequestId: $pullRequestId
      commitOID: $commitOID
      event: $event
      body: $body
    }
  ) {
    pullRequestReview {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<AddReviewMutation, AddReviewMutationVariables>;
export const DeleteReviewDocument = new TypedDocumentString(`
    mutation DeleteReview($pullRequestReviewId: ID!) {
  deletePullRequestReview(input: { pullRequestReviewId: $pullRequestReviewId }) {
    pullRequestReview {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<DeleteReviewMutation, DeleteReviewMutationVariables>;
export const AddCommentDocument = new TypedDocumentString(`
    mutation AddComment($subjectId: ID!, $body: String!) {
  addComment(input: { subjectId: $subjectId, body: $body }) {
    commentEdge {
      node {
        id
      }
    }
  }
}
    `) as unknown as TypedDocumentString<AddCommentMutation, AddCommentMutationVariables>;
export const AddThreadReplyDocument = new TypedDocumentString(`
    mutation AddThreadReply($threadId: ID!, $body: String!, $pullRequestReviewId: ID) {
  addPullRequestReviewThreadReply(
    input: {
      pullRequestReviewThreadId: $threadId
      body: $body
      pullRequestReviewId: $pullRequestReviewId
    }
  ) {
    comment {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<AddThreadReplyMutation, AddThreadReplyMutationVariables>;
export const ResolveThreadDocument = new TypedDocumentString(`
    mutation ResolveThread($threadId: ID!) {
  resolveReviewThread(input: { threadId: $threadId }) {
    thread {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<ResolveThreadMutation, ResolveThreadMutationVariables>;
export const UnresolveThreadDocument = new TypedDocumentString(`
    mutation UnresolveThread($threadId: ID!) {
  unresolveReviewThread(input: { threadId: $threadId }) {
    thread {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<UnresolveThreadMutation, UnresolveThreadMutationVariables>;
export const UpdateReviewCommentDocument = new TypedDocumentString(`
    mutation UpdateReviewComment($id: ID!, $body: String!) {
  updatePullRequestReviewComment(
    input: { pullRequestReviewCommentId: $id, body: $body }
  ) {
    pullRequestReviewComment {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<UpdateReviewCommentMutation, UpdateReviewCommentMutationVariables>;
export const DeleteReviewCommentDocument = new TypedDocumentString(`
    mutation DeleteReviewComment($id: ID!) {
  deletePullRequestReviewComment(input: { id: $id }) {
    pullRequestReview {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<DeleteReviewCommentMutation, DeleteReviewCommentMutationVariables>;
export const UpdateIssueCommentDocument = new TypedDocumentString(`
    mutation UpdateIssueComment($id: ID!, $body: String!) {
  updateIssueComment(input: { id: $id, body: $body }) {
    issueComment {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<UpdateIssueCommentMutation, UpdateIssueCommentMutationVariables>;
export const DeleteIssueCommentDocument = new TypedDocumentString(`
    mutation DeleteIssueComment($id: ID!) {
  deleteIssueComment(input: { id: $id }) {
    clientMutationId
  }
}
    `) as unknown as TypedDocumentString<DeleteIssueCommentMutation, DeleteIssueCommentMutationVariables>;
export const UpdateReviewDocument = new TypedDocumentString(`
    mutation UpdateReview($id: ID!, $body: String!) {
  updatePullRequestReview(input: { pullRequestReviewId: $id, body: $body }) {
    pullRequestReview {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<UpdateReviewMutation, UpdateReviewMutationVariables>;
export const AddReactionDocument = new TypedDocumentString(`
    mutation AddReaction($subjectId: ID!, $content: ReactionContent!) {
  addReaction(input: { subjectId: $subjectId, content: $content }) {
    reaction {
      content
    }
  }
}
    `) as unknown as TypedDocumentString<AddReactionMutation, AddReactionMutationVariables>;
export const RemoveReactionDocument = new TypedDocumentString(`
    mutation RemoveReaction($subjectId: ID!, $content: ReactionContent!) {
  removeReaction(input: { subjectId: $subjectId, content: $content }) {
    reaction {
      content
    }
  }
}
    `) as unknown as TypedDocumentString<RemoveReactionMutation, RemoveReactionMutationVariables>;
export const MarkFileViewedDocument = new TypedDocumentString(`
    mutation MarkFileViewed($pullRequestId: ID!, $path: String!) {
  markFileAsViewed(input: { pullRequestId: $pullRequestId, path: $path }) {
    clientMutationId
  }
}
    `) as unknown as TypedDocumentString<MarkFileViewedMutation, MarkFileViewedMutationVariables>;
export const UnmarkFileViewedDocument = new TypedDocumentString(`
    mutation UnmarkFileViewed($pullRequestId: ID!, $path: String!) {
  unmarkFileAsViewed(input: { pullRequestId: $pullRequestId, path: $path }) {
    clientMutationId
  }
}
    `) as unknown as TypedDocumentString<UnmarkFileViewedMutation, UnmarkFileViewedMutationVariables>;
export const DismissReviewDocument = new TypedDocumentString(`
    mutation DismissReview($id: ID!, $message: String!) {
  dismissPullRequestReview(input: { pullRequestReviewId: $id, message: $message }) {
    pullRequestReview {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<DismissReviewMutation, DismissReviewMutationVariables>;
export const SuggestionTreeDocument = new TypedDocumentString(`
    query SuggestionTree($owner: String!, $name: String!, $commit: GitObjectID!, $dir: String!, $nested: Boolean!) {
  repository(owner: $owner, name: $name) {
    commit: object(oid: $commit) {
      ... on Commit {
        tree {
          oid
          entries {
            name
            mode
          }
        }
      }
    }
    dir: object(expression: $dir) @include(if: $nested) {
      ... on Tree {
        entries {
          name
          mode
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SuggestionTreeQuery, SuggestionTreeQueryVariables>;
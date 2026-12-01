import { Link } from "@tanstack/react-router";
import { useDraft } from "../app/drafts.ts";
import { useWriteAccess } from "../app/writeAccess.tsx";
import { editPullRequest } from "../github/manage.ts";
import { CommentIcon, ConflictIcon, MergeIcon, PencilIcon, PrDraftIcon, PrOpenIcon } from "../list/icons.tsx";
import { External, MergeBadge, SessionBadge } from "../list/PrRows.tsx";
import { unresolvedBadge } from "../logic/badges.ts";
import { draftPrefix, TITLE_SLOT } from "../logic/drafts.ts";
import type { AutoMerge } from "../logic/stacks.ts";
import { timeAgo } from "../logic/time.ts";
import { prUnresolvedSummary } from "../logic/unresolved.ts";
import { HeaderSlotTarget } from "./headerSlot.tsx";
import { usePrListContext } from "./listContext.ts";
import { useOpenPr } from "./PrContext.tsx";
import { usePullRequestStack } from "./usePullRequest.ts";
import { usePrWrite } from "./useWrite.ts";

const plural = (count: number, one: string) => `${count} ${one}${count === 1 ? "" : "s"}`;

function StatePill({ state, draft }: { state: string; draft: boolean }) {
    if (state === "MERGED") {
        return (
            <span className="state-pill merged">
                <MergeIcon />
                Merged
            </span>
        );
    }
    if (state === "CLOSED") {
        return (
            <span className="state-pill closed">
                <PrDraftIcon />
                Closed
            </span>
        );
    }
    return (
        <span className={`state-pill ${draft ? "draft" : "open"}`}>
            {draft ? <PrDraftIcon /> : <PrOpenIcon />}
            {draft ? "Draft" : "Open"}
        </span>
    );
}

/** The title, and on a PR the viewer may change, Edit, which keeps a new title as a draft until it is saved. */
function Title() {
    const { route, detail } = useOpenPr();
    const { pr } = detail;
    const { canWrite } = useWriteAccess(route);
    const [text, setText, clear] = useDraft(draftPrefix(route) + TITLE_SLOT);
    const save = usePrWrite((client, title: string) => editPullRequest(client, pr.id, { title }));
    const editable = canWrite && pr.viewerCanUpdate;
    if (editable && text !== null) {
        return (
            <form
                className="title-edit"
                aria-label="Edit title"
                onSubmit={(event) => {
                    event.preventDefault();
                    if (text.trim() && !save.isPending) save.mutate(text.trim(), { onSuccess: clear });
                }}
            >
                <input
                    aria-label="Title"
                    value={text}
                    // biome-ignore lint/a11y/noAutofocus: the box opens because the reader asked to edit the title
                    autoFocus
                    onChange={(event) => setText(event.target.value)}
                />
                <button type="submit" className="primary-btn" disabled={!text.trim() || save.isPending}>
                    Save
                </button>
                <button type="button" className="step-btn" onClick={clear} disabled={save.isPending}>
                    Cancel
                </button>
                {save.error && <p className="error-text">{save.error.message}</p>}
            </form>
        );
    }
    return (
        <div className="pr-title-row">
            <h1 className="pr-heading">{pr.title}</h1>
            {/* Beside the heading, not in it, so a screen reader reads the title alone. */}
            {editable && (
                <button
                    type="button"
                    className="icon-btn title-edit-btn"
                    aria-label="Edit title"
                    title="Edit title"
                    onClick={() => setText(pr.title)}
                >
                    <PencilIcon />
                </button>
            )}
        </div>
    );
}

/** State, title, and one status line: who, when, branches, commits, the list's badges, and what the open tab adds. */
export function PrHeader() {
    const { route, detail } = useOpenPr();
    const { pr, threads } = detail;
    const { feature, made, reviewed } = usePrListContext(pr.url);
    const stack = usePullRequestStack(route).data ?? [];
    const position = stack.find((node) => node.number === pr.number);
    const unresolved = unresolvedBadge({
        html_url: pr.url,
        ...prUnresolvedSummary(threads, pr.reviews?.nodes ?? []),
    });
    const autoMerge: AutoMerge | null = pr.autoMergeRequest
        ? {
              method: pr.autoMergeRequest.mergeMethod.toLowerCase(),
              enabledBy: pr.autoMergeRequest.enabledBy?.login ?? "",
          }
        : null;
    const head =
        pr.isCrossRepository && pr.headRepositoryOwner
            ? `${pr.headRepositoryOwner.login}:${pr.headRefName}`
            : pr.headRefName;
    const author = pr.author?.login ?? "ghost";
    const commits = plural(pr.commits.totalCount, "commit");

    return (
        <div className="pr-header">
            <div className="pr-state-row">
                <StatePill state={pr.state} draft={pr.isDraft} />
                <External className="pr-ref" href={pr.url} title="Open on GitHub">
                    {route.repo} #{pr.number}
                </External>
                {position?.stack && (
                    <span
                        className="stack-pos"
                        title={`Level ${position.depth} of ${position.stack.maxDepth} in this stack`}
                    >
                        {position.depth}/{position.stack.maxDepth}
                    </span>
                )}
            </div>
            <Title />
            <div className="pr-meta">
                <span className="pr-summary">
                    <External className="who" href={pr.author?.url ?? `https://github.com/${author}`}>
                        {pr.author?.avatarUrl && (
                            <img className="avatar" src={pr.author.avatarUrl} alt="" width={20} height={20} />
                        )}
                        {author}
                    </External>
                    <time className="when" dateTime={pr.createdAt} title={new Date(pr.createdAt).toLocaleString()}>
                        {timeAgo(pr.createdAt)}
                    </time>
                    <span className="meta-dot" aria-hidden="true">
                        ·
                    </span>
                    <span className="pr-branches" title={`${head} into ${pr.baseRefName}`}>
                        <code className="branch">{head}</code>
                        <span aria-hidden="true">→</span>
                        <span className="sr-only">{pr.state === "MERGED" ? "merged into" : "into"}</span>
                        <code className="branch">{pr.baseRefName}</code>
                    </span>
                    <span className="meta-dot" aria-hidden="true">
                        ·
                    </span>
                    <Link className="pr-commits-link" to="/$owner/$repo/pull/$number/commits" params={route}>
                        {commits}
                    </Link>
                </span>
                <span className="pr-subhead">
                    <MergeBadge autoMerge={autoMerge} mergeQueue={pr.mergeQueueEntry} />
                    {pr.state === "OPEN" && pr.mergeable === "CONFLICTING" && (
                        <span className="conflict-badge" title={`Merge conflicts with ${pr.baseRefName}`}>
                            <ConflictIcon />
                            Conflicts
                        </span>
                    )}
                    {unresolved && (
                        <span className="unresolved-badge" title={unresolved.title}>
                            <CommentIcon />
                            {unresolved.count} unresolved
                        </span>
                    )}
                    {feature && (
                        <span
                            className="feature-badge"
                            title={`Part of a change spanning ${feature.repoCount} repositories`}
                        >
                            {feature.label} · {feature.repoCount} repos
                        </span>
                    )}
                    <SessionBadge session={made[0]} sessionRole="made" />
                    <SessionBadge session={reviewed[0]} sessionRole="reviewed" />
                </span>
                <HeaderSlotTarget />
            </div>
        </div>
    );
}

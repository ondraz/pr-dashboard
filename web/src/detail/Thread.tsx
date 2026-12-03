import { Link, useLocation, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { stepTo } from "../app/keys.ts";
import type { ReviewThread } from "../github/pullRequest.ts";
import { GitHubIcon, LinkIcon } from "../list/icons.tsx";
import { External } from "../list/PrRows.tsx";
import { commentAnchor, conversationAnchor, hunkTail, isPendingThread, threadLines } from "../logic/conversation.ts";
import { timeAgo } from "../logic/time.ts";
import { CommentBody } from "./CommentBody.tsx";
import { NewTag } from "./NewTag.tsx";
import { useOpenPr } from "./PrContext.tsx";
import { reveal } from "./reveal.ts";
import { SuggestionActions } from "./Suggestions.tsx";
import { ThreadActions } from "./ThreadActions.tsx";

interface Actor {
    login: string;
    avatarUrl?: string;
    url?: string;
}

export function Who({ actor }: { actor: Actor | null | undefined }) {
    const login = actor?.login ?? "ghost";
    return (
        <span className="who">
            {actor?.avatarUrl && <img className="avatar" src={actor.avatarUrl} alt="" width={20} height={20} />}
            <External href={actor?.url ?? `https://github.com/${login}`}>{login}</External>
        </span>
    );
}

/**
 * When something happened. Given the GitHub URL of a comment or review, the time links to it on this page, as
 * GitHub's does there, beside a button that copies that link and one that opens it on GitHub.
 */
export function When({ at, href }: { at: string; href?: string }) {
    const text = timeAgo(at);
    const anchor = commentAnchor(href);
    return (
        <>
            <time className="when" dateTime={at} title={new Date(at).toLocaleString()}>
                {anchor ? (
                    <Permalink anchor={anchor}>{text}</Permalink>
                ) : href ? (
                    <External href={href}>{text}</External>
                ) : (
                    text
                )}
            </time>
            {anchor && href && <CommentLinks anchor={anchor} href={href} />}
        </>
    );
}

/** A link to a comment in the Conversation tab, which goes there from another tab and lights the comment up. */
function Permalink({ anchor, children }: { anchor: string; children: string }) {
    const { route } = useOpenPr();
    const hash = useLocation({ select: (location) => location.hash });
    return (
        <Link
            to="/$owner/$repo/pull/$number"
            params={route}
            hash={anchor}
            hashScrollIntoView={false}
            title="Link to this comment"
            onClick={() => {
                // The same link again leaves the location as it is, so nothing else brings the comment back.
                const target = document.getElementById(anchor);
                if (hash === anchor && target) reveal(target);
            }}
        >
            {children}
        </Link>
    );
}

function CommentLinks({ anchor, href }: { anchor: string; href: string }) {
    const { route } = useOpenPr();
    const router = useRouter();
    const [copied, setCopied] = useState<"copied" | "failed" | null>(null);
    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(null), 1500);
        return () => clearTimeout(timer);
    }, [copied]);
    const copy = () => {
        const { href: path } = router.buildLocation({ to: "/$owner/$repo/pull/$number", params: route, hash: anchor });
        navigator.clipboard.writeText(new URL(path, window.location.origin).href).then(
            () => setCopied("copied"),
            () => setCopied("failed"),
        );
    };
    return (
        <span className="comment-links">
            <button
                type="button"
                className="icon-link"
                aria-label="Copy link to this comment"
                title="Copy link"
                onClick={copy}
            >
                <LinkIcon />
            </button>
            <External className="icon-link" href={href} title="Open this comment on GitHub">
                <GitHubIcon />
            </External>
            {copied && (
                <span className="comment-links-note" role="status">
                    {copied === "copied" ? "Link copied" : "Could not copy the link"}
                </span>
            )}
        </span>
    );
}

/**
 * Scrolls to the next or previous unresolved thread inside `scope`, or to a file whose threads are not drawn
 * yet, which draws them, and puts the focus on it; false at either end.
 */
export function stepThread(scope: string, direction: 1 | -1): boolean {
    const target = stepTo(
        Array.from(document.querySelectorAll(`${scope} .thread:not(.resolved), ${scope} [data-undrawn-threads]`)),
        direction,
    );
    target?.querySelector<HTMLElement>(":scope > summary, .file-toggle")?.focus({ preventScroll: true });
    return !!target;
}

/** A review thread: where it is, the diff it was left on unless it sits in a diff already, and every comment. */
export function Thread({ thread, inDiff = false }: { thread: ReviewThread; inDiff?: boolean }) {
    const comments = (thread.comments.nodes ?? []).filter((comment) => !!comment);
    const first = comments[0];
    const where = threadLines(thread);
    return (
        <details
            id={inDiff ? undefined : conversationAnchor(thread.id)}
            className={`thread${thread.isResolved ? " resolved" : ""}`}
            open={!thread.isResolved}
        >
            <summary>
                <code>
                    {thread.path}
                    {where}
                </code>
                {isPendingThread(thread) && <span className="thread-tag pending">Pending</span>}
                {thread.isOutdated && <span className="thread-tag">Outdated</span>}
                {thread.isResolved && <span className="thread-tag">Resolved</span>}
            </summary>
            {!inDiff && first?.diffHunk && thread.subjectType !== "FILE" && (
                <pre className="hunk">
                    {hunkTail(first.diffHunk).map((row, n) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: the lines of one fixed hunk
                        <div key={n} className={`hunk-${row.kind}`}>
                            {row.text || " "}
                        </div>
                    ))}
                </pre>
            )}
            {comments.map((comment) => (
                <div key={comment.id} id={commentAnchor(comment.url) ?? undefined} className="thread-comment">
                    <div className="thread-comment-header">
                        <Who actor={comment.author} /> <When at={comment.createdAt} href={comment.url} />
                        <NewTag at={comment.createdAt} author={comment.author?.login} />
                        {comment.state === "PENDING" && comment !== first && (
                            <span className="thread-tag pending">Pending</span>
                        )}
                    </div>
                    <CommentBody kind="review-comment" comment={comment} />
                    <SuggestionActions commentId={comment.id} />
                </div>
            ))}
            <ThreadActions thread={thread} />
        </details>
    );
}

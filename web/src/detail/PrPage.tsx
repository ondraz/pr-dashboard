import { useQueryClient } from "@tanstack/react-query";
import { Link, Outlet, useMatchRoute, useParams } from "@tanstack/react-router";
import { type CSSProperties, type ReactNode, useLayoutEffect, useMemo, useState } from "react";
import { useAuth } from "../app/AuthProvider.tsx";
import { useDashboardState } from "../app/DashboardProvider.tsx";
import { useBackToList } from "../app/listReturn.tsx";
import { SignIn } from "../app/SignIn.tsx";
import { useWriteAccess } from "../app/writeAccess.tsx";
import type { PullRequestDetail } from "../github/pullRequest.ts";
import { ArrowLeftIcon, GitHubIcon } from "../list/icons.tsx";
import { External } from "../list/PrRows.tsx";
import { shortCount } from "../logic/diff.ts";
import { githubPrUrl, type PrRoute } from "../logic/prRoute.ts";
import { timeAgo } from "../logic/time.ts";
import { AgentButtons, AgentPanel, type AgentTask } from "./AgentPanel.tsx";
import { CopyGitHubLink } from "./CopyGitHubLink.tsx";
import { HeaderSlotContext } from "./headerSlot.tsx";
import { PrContext } from "./PrContext.tsx";
import { PrHeader } from "./PrHeader.tsx";
import { PrSteps } from "./PrSteps.tsx";
import { ReviewButton, ReviewPanel } from "./ReviewPanel.tsx";
import { ShortcutsHelp } from "./ShortcutsHelp.tsx";
import { Sidebar } from "./Sidebar.tsx";
import { SidebarResizer, useSidebarWidth } from "./SidebarResizer.tsx";
import { SuggestionBatch } from "./Suggestions.tsx";
import { useLastOpened } from "./useLastOpened.ts";
import { prQueryKey, usePullRequest, usePullRequestLiveCheck } from "./usePullRequest.ts";

function BackButton() {
    const back = useBackToList();
    return (
        <Link
            to="/"
            className="back-btn"
            onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                event.preventDefault();
                back();
            }}
        >
            <ArrowLeftIcon />
            Pull requests
        </Link>
    );
}

/**
 * Summary (the description, the activity and the sidebar) and Changes (the diff). Commits and checks
 * are a click away from the summary, under its commit count and its checks.
 */
function ViewTabs({ route, detail }: { route: PrRoute; detail: PullRequestDetail }) {
    const tab = { className: "view-tab", activeProps: { "aria-current": "page" as const } };
    const { additions, deletions, changedFiles } = detail.pr;
    return (
        <nav className="view-tabs" aria-label="Pull request">
            <Link {...tab} to="/$owner/$repo/pull/$number" params={route} activeOptions={{ exact: true }}>
                Summary
            </Link>
            <Link
                {...tab}
                to="/$owner/$repo/pull/$number/files"
                params={route}
                title={`${changedFiles} ${changedFiles === 1 ? "file" : "files"} changed, ${additions} lines added and ${deletions} removed`}
            >
                Changes <span className="diffstat-add">+{shortCount(additions)}</span>{" "}
                <span className="diffstat-del">−{shortCount(deletions)}</span>
            </Link>
        </nav>
    );
}

/**
 * Publishes the sticky top bar's height as `--pr-topbar-height`, so what sticks or scrolls to the top
 * of the page (a file's header, a jump to a file or thread, the tree and the sidebar) stays below it.
 * The bar wraps onto two lines in a narrow window, so it is measured rather than assumed.
 */
function useTopBarHeight() {
    // A callback ref: the bar is drawn anew once the PR has loaded, and the new one is the one to watch.
    const [bar, setBar] = useState<HTMLDivElement | null>(null);
    useLayoutEffect(() => {
        if (!bar) return;
        const root = document.documentElement;
        const publish = () => root.style.setProperty("--pr-topbar-height", `${bar.offsetHeight}px`);
        publish();
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(publish);
        observer?.observe(bar);
        return () => {
            observer?.disconnect();
            root.style.removeProperty("--pr-topbar-height");
        };
    }, [bar]);
    return setBar;
}

/** Why the page offers no review actions, when it does not. */
function WriteNote({ route }: { route: PrRoute }) {
    const { reason } = useWriteAccess(route);
    if (reason?.kind === "refused") {
        return (
            <div className="timeline-note write-note">
                GitHub refused a change in {route.owner}/{route.repo} ({reason.message}), so the review actions are
                hidden here. The GitHub App may not be installed on this repository, or lack a permission it needs.
            </div>
        );
    }
    return null;
}

/** One PR, at the same path as on GitHub: its header, tabs, the open tab and the sidebar. */
export function PrPage() {
    const { owner, repo, number } = useParams({ from: "/$owner/$repo/pull/$number" });
    const route = useMemo(() => ({ owner, repo, number }), [owner, repo, number]);
    const auth = useAuth();
    const { github } = useDashboardState();
    const queryClient = useQueryClient();
    const query = usePullRequest(route);
    const { data, error, isFetching } = query;
    const { canWrite, reason } = useWriteAccess(route);
    const [reviewing, setReviewing] = useState(false);
    const [agent, setAgent] = useState<AgentTask | null>(null);
    usePullRequestLiveCheck(route, data, isFetching);
    const topBar = useTopBarHeight();
    const [sidebarWidth, setSidebarWidth] = useSidebarWidth();
    const [headerSlot, setHeaderSlot] = useState<HTMLElement | null>(null);
    const slot = useMemo(() => ({ slot: headerSlot, setSlot: setHeaderSlot }), [headerSlot]);
    const lastOpened = useLastOpened(route, data?.pr.headRefOid, query.dataUpdatedAt);
    const open = useMemo(() => (data ? { route, detail: data, lastOpened } : null), [route, data, lastOpened]);
    // The diff takes the whole width, as on GitHub.
    const matchRoute = useMatchRoute();
    const wide =
        !!matchRoute({ to: "/$owner/$repo/pull/$number/files", fuzzy: true }) ||
        !!matchRoute({ to: "/$owner/$repo/pull/$number/commits/$sha" });
    // The commits and the stack are read again with the PR.
    const refresh = () => void queryClient.invalidateQueries({ queryKey: prQueryKey(github?.id, route) });

    let content: ReactNode;
    if (!auth.ready) {
        content = (
            <div className="loading">
                <div className="spinner" />
                <div>Checking sign-in...</div>
            </div>
        );
    } else if (!auth.credentials) {
        content = (
            <>
                <div className="empty">Sign in to open this pull request.</div>
                <SignIn onSaveToken={auth.saveToken} />
            </>
        );
    } else if (error && !data) {
        content = <div className="error">{error.message}</div>;
    } else if (!open) {
        content = (
            <div className="loading">
                <div className="spinner" />
                <div>Loading pull request...</div>
            </div>
        );
    } else {
        content = (
            <>
                {error && <div className="error">Refresh failed: {error.message}</div>}
                <WriteNote route={route} />
                {agent && open.detail.pr.state === "OPEN" && (
                    <AgentPanel key={agent} task={agent} onClose={() => setAgent(null)} />
                )}
                {reviewing && canWrite && <ReviewPanel onDone={() => setReviewing(false)} />}
                <SuggestionBatch />
                {wide ? (
                    <>
                        <PrHeader />
                        <Outlet />
                    </>
                ) : (
                    <div className="detail-body" style={{ "--sidebar-width": `${sidebarWidth}px` } as CSSProperties}>
                        <div className="detail-main">
                            <PrHeader />
                            <Outlet />
                        </div>
                        <div className="sidebar-column">
                            <SidebarResizer width={sidebarWidth} onResize={setSidebarWidth} />
                            <Sidebar />
                        </div>
                    </div>
                )}
            </>
        );
    }
    // A review started on a PR since closed can still be finished or discarded.
    const reviewable = !!open && (open.detail.pr.state === "OPEN" || !!open.detail.pr.pendingReview?.nodes?.length);

    const page = (
        <>
            <div className={`progress-bar${isFetching ? " active" : ""}`} aria-hidden="true" />
            <div className="pr-topbar" ref={topBar}>
                <div className="pr-topbar-left">
                    <BackButton />
                    <PrSteps url={githubPrUrl(route)} />
                    {open && <ViewTabs route={route} detail={open.detail} />}
                </div>
                <div className="pr-topbar-right">
                    {open?.detail.pr.state === "OPEN" && <AgentButtons open={agent} onOpen={setAgent} />}
                    {open && canWrite && reviewable ? (
                        <ReviewButton open={reviewing} onToggle={() => setReviewing(!reviewing)} />
                    ) : open && reason?.kind === "token" ? (
                        <span className="muted read-only-note" title="Sign in with the GitHub App to review here">
                            Read-only token
                        </span>
                    ) : null}
                    <span className="topbar-tools">
                        <External className="icon-btn" href={githubPrUrl(route)} title="Open on GitHub">
                            <GitHubIcon />
                            <span className="sr-only">
                                Open {owner}/{repo}#{number} on GitHub
                            </span>
                        </External>
                        <CopyGitHubLink url={githubPrUrl(route)} />
                        <ShortcutsHelp />
                        <button
                            type="button"
                            className={`refresh-btn${isFetching ? " is-refreshing" : ""}`}
                            disabled={isFetching || !auth.credentials}
                            title={
                                isFetching
                                    ? "Refreshing…"
                                    : query.dataUpdatedAt
                                      ? `Updated ${timeAgo(query.dataUpdatedAt)}`
                                      : undefined
                            }
                            onClick={refresh}
                        >
                            <span className="btn-spinner" />
                            <span>Refresh</span>
                        </button>
                    </span>
                </div>
            </div>
            <div className={`container detail-container${wide ? " wide" : ""}`}>{content}</div>
        </>
    );
    return open ? (
        <PrContext value={open}>
            <HeaderSlotContext value={slot}>{page}</HeaderSlotContext>
        </PrContext>
    ) : (
        page
    );
}

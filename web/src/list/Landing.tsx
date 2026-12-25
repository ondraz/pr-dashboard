import { useIsMutating, useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDashboardState } from "../app/DashboardProvider.tsx";
import { useWriteAccess } from "../app/writeAccess.tsx";
import { ConfirmLanding, MethodSelect } from "../detail/ConfirmLanding.tsx";
import { type GitHubClient, WriteRefused } from "../github/client.ts";
import type { MyPr } from "../github/dashboard.ts";
import { type LandingSnapshot, landStack, loadLanding, loadSettledLanding } from "../github/landing.ts";
import { type Landing, landPullRequest } from "../github/manage.ts";
import { landingRefusal, landingRun, landsAlone, movedSince, readyToLand } from "../logic/landing.ts";
import { type LandAction, type MergeMethod, mergeActions } from "../logic/mergeActions.ts";
import { githubPrUrl, type PrRoute, prRouteOf } from "../logic/prRoute.ts";
import type { Stack } from "../logic/stacks.ts";
import { useGitHubStack } from "./githubStackQuery.ts";
import { PrLink } from "./PrRows.tsx";

type Outcome = "Merged" | "Queued" | "Merging" | "Auto-merge on";

/** Lands the top of the PRs the viewer was shown, and with it the ones below, if all still is as shown. */
async function land(client: GitHubClient, shown: LandingSnapshot, landing: Landing): Promise<Outcome> {
    const routes = shown.prs.map((pr) => pr.route);
    // GitHub checks only the top PR's head, and none of the rest.
    const now = await loadLanding(client, routes);
    const refusal = landingRefusal(now.prs, now.stackOpen);
    if (refusal) throw new Error(refusal);
    const moved = movedSince(shown.prs, now.prs);
    if (moved.length) {
        throw new Error(
            `Not merged: new commits on ${moved.map((number) => `#${number}`).join(", ")}. Cancel and open it again to see them.`,
        );
    }
    const top = now.prs.at(-1);
    if (!top) throw new Error("Nothing to merge");
    const { land: action, method, message } = landing;
    // A PR of a GitHub stack merges only this way, the bottom one included.
    if (now.stackOpen && (action === "merge" || action === "enqueue")) {
        const result = await landStack(client, top.route, { headOid: top.headOid, action, method, message });
        return result === "merged" ? "Merged" : result === "enqueued" ? "Queued" : "Merging";
    }
    await landPullRequest(client, top, landing);
    return action === "merge" ? "Merged" : action === "enqueue" ? "Queued" : "Auto-merge on";
}

const WAITS = new Set<LandAction>(["auto-merge", "queue-when-ready"]);

const NO_ROUTE: PrRoute = { owner: "", repo: "", number: 0 };
const landKey = (routes: readonly PrRoute[]) => {
    const { owner, repo } = routes.at(-1) ?? NO_ROUTE;
    return ["land", owner, repo, routes.map((route) => route.number)];
};

/** Whether one of these PRs is landing now, alone or in a stack: a second merge must not cross the first. */
function useIsLanding(routes: readonly PrRoute[]): boolean {
    const key = landKey(routes);
    const running = useIsMutating({
        mutationKey: key.slice(0, 3),
        predicate: ({ options }) => {
            const landing = options.mutationKey?.[3];
            return Array.isArray(landing) && routes.some((route) => landing.includes(route.number));
        },
    });
    return running > 0;
}

/**
 * Asks GitHub where the PRs stand now, then for the confirmation. What it read stays put while it is open, so
 * that only what the viewer saw gets merged.
 */
function LandingPanel({
    routes,
    onDone,
    onClose,
}: {
    /** Bottom first; more than one lands a stack. */
    routes: readonly PrRoute[];
    onDone: (outcome: Outcome) => void;
    onClose: () => void;
}) {
    const { github, refresh } = useDashboardState();
    const top = routes.at(-1) ?? NO_ROUTE;
    const access = useWriteAccess(top);
    const [picked, setPicked] = useState<MergeMethod | null>(null);
    const live = useQuery({
        queryKey: ["landing", github?.id, top.owner, top.repo, routes.map((route) => route.number)],
        enabled: !!github,
        staleTime: Number.POSITIVE_INFINITY,
        gcTime: 0,
        queryFn: () => {
            if (!github) throw new Error("Not signed in");
            return loadSettledLanding(github.client, routes);
        },
    });
    const landing = useMutation({
        mutationKey: landKey(routes),
        mutationFn: async (args: Landing) => {
            if (!github || !live.data) throw new Error("Not signed in");
            return land(github.client, live.data, args);
        },
        onSuccess: (outcome) => {
            // GitHub may still turn it down, so this one must not stand in for the button.
            if (outcome !== "Merging") onDone(outcome);
        },
        onSettled: refresh,
        onError: (error) => {
            if (error instanceof WriteRefused) access.refuse(error.message);
        },
    });

    const busy = useIsLanding(routes);
    const several = routes.length > 1;
    const notice = (text: string, className = "error-text") => (
        <>
            <p className={className}>{text}</p>
            <button type="button" className="step-btn" onClick={onClose}>
                Close
            </button>
        </>
    );
    const body = () => {
        if (landing.isSuccess) return notice("GitHub is still merging. Refresh the list to see how it ends.", "muted");
        if (live.error) return notice(live.error.message);
        const prs = live.data?.prs;
        const bottom = prs?.[0];
        if (!prs || !bottom) return <p className="muted">Asking GitHub...</p>;

        const refusal = landingRefusal(prs, live.data?.stackOpen ?? null);
        if (refusal) return notice(refusal);
        const actions = mergeActions(bottom.actionInput);
        const action = actions.land;
        if (bottom.actionInput.mergeStateStatus === "UNKNOWN" && (!action || several)) {
            return notice(`GitHub is still working out whether #${bottom.number} can merge. Try again in a moment.`);
        }
        // Auto-merge takes one PR, so a stack waits until its bottom PR can merge.
        if (!action || (several && WAITS.has(action))) {
            return notice(
                `GitHub does not let #${bottom.number} merge yet: a check, a review or a branch rule still stands in the way.`,
            );
        }
        const method = picked && actions.methods.includes(picked) ? picked : (actions.methods[0] ?? null);
        return (
            <>
                <p className="landing-into">
                    {several ? `${prs.length} PRs` : `#${bottom.number}`} into <code>{bottom.baseRefName}</code>
                    {WAITS.has(action) && ", once its checks and reviews pass"}
                </p>
                {several && (
                    <ol className="landing-prs">
                        {prs.map((pr) => (
                            <li key={pr.number}>
                                <PrLink htmlUrl={githubPrUrl(pr.route)}>
                                    #{pr.number} {pr.title}
                                </PrLink>
                            </li>
                        ))}
                    </ol>
                )}
                <div className="merge-land">
                    <MethodSelect methods={actions.methods} method={method} disabled={busy} onPick={setPicked} />
                </div>
                <ConfirmLanding
                    // Each method has a message of its own, so an edit must not carry over.
                    key={method}
                    route={top}
                    action={action}
                    method={method}
                    {...(several ? { withMessage: false } : {})}
                    busy={busy}
                    error={landing.error}
                    onCancel={onClose}
                    onConfirm={(message) => landing.mutate({ land: action, method, message })}
                />
            </>
        );
    };
    return (
        <section className="merge-actions landing-panel" aria-label={several ? "Merge stack" : `Merge #${top.number}`}>
            {body()}
        </section>
    );
}

interface Offer {
    /** Bottom first. */
    routes: PrRoute[];
    label: string;
    title: string;
}

/**
 * The button for what can land, and its confirmation. The outcome stands in for the button until the list
 * catches up, which GitHub's search can take a minute to do.
 */
function useLanding(offer: Offer | null) {
    // Stays as it was opened while the list or the write access changes, so that its outcome can be read.
    const [opened, setOpened] = useState<PrRoute[] | null>(null);
    const [outcome, setOutcome] = useState<Outcome | null>(null);
    const busy = useIsLanding(opened ?? offer?.routes ?? []);
    // Once it is no longer ready, as when it joined the queue, a later offer starts afresh.
    if (!offer && outcome) setOutcome(null);

    const panel = opened && (
        <LandingPanel
            routes={opened}
            onDone={(done) => {
                setOpened(null);
                setOutcome(done);
            }}
            onClose={() => setOpened(null)}
        />
    );
    if (!offer) return { button: null, panel };
    if (outcome) return { button: <span className="review-status review-approved">{outcome}</span>, panel };
    const button = (
        <button
            type="button"
            className="primary-btn land-btn"
            aria-expanded={!!opened}
            title={offer.title}
            disabled={busy}
            onClick={() => setOpened(opened ? null : offer.routes)}
        >
            {offer.label}
        </button>
    );
    return { button, panel };
}

/** The Merge button of a PR that is ready to land, and its confirmation. */
export function RowLanding({ pr }: { pr: MyPr }) {
    const route = prRouteOf(pr.html_url);
    const { canWrite } = useWriteAccess(route ?? NO_ROUTE);
    const offered = route && canWrite && landsAlone(pr);
    const { button, panel } = useLanding(
        offered ? { routes: [route], label: "Merge", title: `Merge #${pr.number}` } : null,
    );
    return (
        <>
            {button}
            {panel}
        </>
    );
}

/** The header's button and the panel below it, for the PRs of a GitHub stack that can land together. */
export function useStackLanding(stack: Stack, prs: readonly MyPr[]) {
    const { data: githubStack } = useGitHubStack(stack, prs.filter(readyToLand).length > 1);
    const openNumbers = githubStack?.open ?? [];
    const run = landingRun(openNumbers, prs);
    const whole = run.length === openNumbers.length;
    return useLanding(
        run.length > 1
            ? {
                  routes: run.flatMap((pr) => prRouteOf(pr.html_url) ?? []),
                  label: whole ? `Merge stack (${run.length})` : `Merge ${run.length} of ${openNumbers.length}`,
                  title: `Merge ${run.map((pr) => `#${pr.number}`).join(", ")} together`,
              }
            : null,
    );
}

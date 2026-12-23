import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useDashboardState } from "../app/DashboardProvider.tsx";
import { useWriteAccess } from "../app/writeAccess.tsx";
import { ConfirmLanding, MethodSelect } from "../detail/ConfirmLanding.tsx";
import { type GitHubClient, WriteRefused } from "../github/client.ts";
import type { MyPr } from "../github/dashboard.ts";
import { type LandingState, landStack, loadGitHubStack, loadLandingState } from "../github/landing.ts";
import { type Landing, landPullRequest } from "../github/manage.ts";
import { landingProblem, landingRun, landsAlone, readyToLand } from "../logic/landing.ts";
import { type LandAction, type MergeMethod, mergeActions } from "../logic/mergeActions.ts";
import { type PrRoute, prRouteOf } from "../logic/prRoute.ts";
import { PrLink } from "./PrRows.tsx";

type Outcome = "Merged" | "Queued" | "Merging" | "Auto-merge on";

/** Lands the top of `prs` (bottom first), and with it the ones below. */
async function land(client: GitHubClient, prs: readonly LandingState[], stacked: boolean, landing: Landing) {
    const top = prs.at(-1);
    if (!top) throw new Error("Nothing to merge");
    const { land: action, method, message } = landing;
    if (stacked && (action === "merge" || action === "enqueue")) {
        const result = await landStack(client, top.route, { headOid: top.headOid, action, method, message });
        return result === "merged" ? "Merged" : result === "enqueued" ? "Queued" : "Merging";
    }
    await landPullRequest(client, top, landing);
    return action === "merge" ? "Merged" : action === "enqueue" ? "Queued" : "Auto-merge on";
}

const WAITS = new Set<LandAction>(["auto-merge", "queue-when-ready"]);

/**
 * Asks GitHub where the PRs stand now, then for the confirmation. What it read stays put while it is open, so
 * the merge is made at the heads the viewer saw.
 */
function LandingPanel({
    routes,
    stacked,
    onDone,
    onClose,
}: {
    /** Bottom first; more than one lands a stack. */
    routes: readonly PrRoute[];
    stacked: boolean;
    onDone: (outcome: Outcome) => void;
    onClose: () => void;
}) {
    const { github, refresh } = useDashboardState();
    const top = routes.at(-1) as PrRoute;
    const access = useWriteAccess(top);
    const [picked, setPicked] = useState<MergeMethod | null>(null);
    const live = useQuery({
        queryKey: ["landing", github?.id, top.owner, top.repo, routes.map((route) => route.number)],
        enabled: !!github,
        staleTime: Number.POSITIVE_INFINITY,
        gcTime: 0,
        queryFn: () => {
            if (!github) throw new Error("Not signed in");
            return Promise.all(routes.map((route) => loadLandingState(github.client, route)));
        },
    });
    const landing = useMutation({
        mutationFn: async (args: Landing): Promise<Outcome> => {
            if (!github || !live.data) throw new Error("Not signed in");
            return land(github.client, live.data, stacked, args);
        },
        onSuccess: onDone,
        onSettled: refresh,
        onError: (error) => {
            if (error instanceof WriteRefused) access.refuse(error.message);
        },
    });

    const several = routes.length > 1;
    const close = (
        <button type="button" className="step-btn" onClick={onClose}>
            Close
        </button>
    );
    const body = () => {
        if (live.error) {
            return (
                <>
                    <p className="error-text">{live.error.message}</p>
                    {close}
                </>
            );
        }
        const prs = live.data;
        const bottom = prs?.[0];
        if (!prs || !bottom) return <p className="muted">Asking GitHub...</p>;

        const problems = prs.flatMap((pr) => {
            const problem = landingProblem(pr);
            return problem ? [`#${pr.route.number} ${problem}`] : [];
        });
        const actions = mergeActions(bottom.actionInput);
        const action = actions.land;
        // Auto-merge takes one PR, so a stack waits until its bottom PR can merge.
        const blocked = !action || (several && WAITS.has(action));
        if (problems.length || blocked) {
            return (
                <>
                    <p className="error-text">
                        {problems.length
                            ? `Not merged: ${problems.join(", ")}.`
                            : `GitHub does not let #${bottom.route.number} merge yet: a check, a review or a branch rule still stands in the way.`}
                    </p>
                    {close}
                </>
            );
        }
        const method = picked && actions.methods.includes(picked) ? picked : (actions.methods[0] ?? null);
        return (
            <>
                <p className="landing-into">
                    {several ? `${prs.length} PRs` : `#${bottom.route.number}`} into <code>{bottom.baseRefName}</code>
                    {WAITS.has(action) && ", once its checks and reviews pass"}
                </p>
                {several && (
                    <ol className="landing-prs">
                        {prs.map((pr) => (
                            <li key={pr.route.number}>
                                <PrLink
                                    htmlUrl={`https://github.com/${pr.route.owner}/${pr.route.repo}/pull/${pr.route.number}`}
                                >
                                    #{pr.route.number} {pr.title}
                                </PrLink>
                            </li>
                        ))}
                    </ol>
                )}
                <div className="merge-land">
                    <MethodSelect
                        methods={actions.methods}
                        method={method}
                        disabled={landing.isPending}
                        onPick={setPicked}
                    />
                </div>
                <ConfirmLanding
                    route={top}
                    action={action}
                    method={method}
                    {...(several ? { withMessage: false } : {})}
                    busy={landing.isPending}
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

function LandButton({
    label,
    title,
    open,
    onToggle,
}: {
    label: string;
    title: string;
    open: boolean;
    onToggle: () => void;
}) {
    return (
        <button type="button" className="primary-btn land-btn" aria-expanded={open} title={title} onClick={onToggle}>
            {label}
        </button>
    );
}

const Done = ({ outcome }: { outcome: Outcome }) => <span className="review-status review-approved">{outcome}</span>;

function RowLandingOpen({ pr, route }: { pr: MyPr; route: PrRoute }) {
    const [open, setOpen] = useState(false);
    const [outcome, setOutcome] = useState<Outcome | null>(null);
    if (outcome) return <Done outcome={outcome} />;
    return (
        <>
            <LandButton label="Merge" title={`Merge #${pr.number}`} open={open} onToggle={() => setOpen(!open)} />
            {open && (
                <LandingPanel
                    routes={[route]}
                    stacked={(pr.stackNode?.stack?.size ?? 1) > 1}
                    onDone={setOutcome}
                    onClose={() => setOpen(false)}
                />
            )}
        </>
    );
}

/**
 * The Merge button of a PR that is ready to land, and its confirmation. The outcome stands in for the button
 * until the list catches up, which GitHub's search can take a minute to do.
 */
export function RowLanding({ pr }: { pr: MyPr }) {
    const route = prRouteOf(pr.html_url);
    return route && landsAlone(pr) ? <WritableRow pr={pr} route={route} /> : null;
}

function WritableRow({ pr, route }: { pr: MyPr; route: PrRoute }) {
    return useWriteAccess(route).canWrite ? <RowLandingOpen pr={pr} route={route} /> : null;
}

/** The header's button and the panel below it, for the PRs of a GitHub stack that can land together. */
export function useStackLanding(prs: readonly MyPr[]) {
    const { github } = useDashboardState();
    const ready = prs.filter(readyToLand);
    // Any member finds the stack; the lowest one keeps the question the same as PRs above come and go.
    const route = prRouteOf(ready.at(-1)?.html_url ?? "");
    const access = useWriteAccess(route ?? { owner: "", repo: "", number: 0 });
    const enabled = !!github && !!route && ready.length > 1 && access.canWrite;
    const stack = useQuery({
        queryKey: ["github-stack", github?.id, route?.owner, route?.repo, prs.map((pr) => pr.number)],
        enabled,
        queryFn: () => {
            if (!github || !route) throw new Error("Not signed in");
            return loadGitHubStack(github.client, route);
        },
    });
    const [open, setOpen] = useState(false);
    const [outcome, setOutcome] = useState<Outcome | null>(null);

    const openNumbers = (enabled && stack.data) || [];
    const run = landingRun(openNumbers, prs);
    const offered = run.length > 1;
    // Once the stack is no longer ready, as when it joined the queue, a later offer starts afresh.
    useEffect(() => {
        if (offered) return;
        setOpen(false);
        setOutcome(null);
    }, [offered]);
    if (!offered) return { button: null, panel: null };
    if (outcome) return { button: <Done outcome={outcome} />, panel: null };
    const whole = run.length === openNumbers.length;
    return {
        button: (
            <LandButton
                label={whole ? `Merge stack (${run.length})` : `Merge ${run.length} of ${openNumbers.length}`}
                title={`Merge ${run.map((pr) => `#${pr.number}`).join(", ")} together`}
                open={open}
                onToggle={() => setOpen(!open)}
            />
        ),
        panel: open ? (
            <LandingPanel
                key={run.map((pr) => pr.number).join()}
                routes={run.flatMap((pr) => prRouteOf(pr.html_url) ?? [])}
                stacked
                onDone={setOutcome}
                onClose={() => setOpen(false)}
            />
        ) : null,
    };
}

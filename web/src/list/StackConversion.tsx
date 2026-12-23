import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useDashboardState } from "../app/DashboardProvider.tsx";
import { useWriteAccess } from "../app/writeAccess.tsx";
import { WriteRefused } from "../github/client.ts";
import { convertStack } from "../github/githubStack.ts";
import { convertibleChain, type StackConversion, stackConversion } from "../logic/githubStack.ts";
import type { PrRoute } from "../logic/prRoute.ts";
import type { Stack } from "../logic/stacks.ts";
import { githubStackKey, stackRoute, useGitHubStack } from "./githubStackQuery.ts";
import { PrLink } from "./PrRows.tsx";

const LABEL = { create: "Convert to GitHub stack", add: "Add to GitHub stack" } as const;

const convertKey = (route: PrRoute | null) => ["convert-stack", route?.owner, route?.repo, route?.number];

function ConversionPanel({
    stack,
    route,
    conversion,
    onClose,
}: {
    stack: Stack;
    route: PrRoute;
    conversion: StackConversion;
    onClose: () => void;
}) {
    const { github, updatedAt } = useDashboardState();
    const access = useWriteAccess(route);
    const queryClient = useQueryClient();
    const convert = useMutation({
        mutationKey: convertKey(route),
        mutationFn: () => {
            if (!github) throw new Error("Not signed in");
            return convertStack(github.client, route, conversion);
        },
        onSuccess: (made) => {
            onClose();
            queryClient.setQueryData(githubStackKey(github?.id, updatedAt, stack), made);
        },
        onError: (error) => {
            if (error instanceof WriteRefused) access.refuse(error.message);
        },
    });
    return (
        <section className="merge-actions landing-panel" aria-label={LABEL[conversion.kind]}>
            <p>
                {conversion.kind === "create"
                    ? "GitHub will keep these PRs as one stack, bottom first:"
                    : "GitHub will add these PRs on top of its stack, bottom first:"}
            </p>
            <ol className="landing-prs">
                {conversion.prs.map((pr) => (
                    <li key={pr.number}>
                        <PrLink htmlUrl={pr.html_url}>
                            #{pr.number} {pr.title}
                        </PrLink>
                    </li>
                ))}
            </ol>
            <p>
                The rules of <code>{stack.rootBaseRef}</code> then apply to each of them, so one may need more reviews
                or checks than now.
            </p>
            {convert.error && <p className="error-text">{convert.error.message}</p>}
            <div className="composer-actions">
                <button type="button" className="step-btn" onClick={onClose} disabled={convert.isPending}>
                    Cancel
                </button>
                <button
                    type="button"
                    className="primary-btn"
                    onClick={() => convert.mutate()}
                    disabled={convert.isPending}
                >
                    {conversion.kind === "create" ? "Confirm convert" : "Confirm add"}
                </button>
            </div>
        </section>
    );
}

/** The header's button and panel that make GitHub keep a stack the dashboard inferred from branch names. */
export function useStackConversion(stack: Stack) {
    const { data } = useDashboardState();
    const chain = data ? convertibleChain(stack, data.login) : null;
    const { data: existing } = useGitHubStack(stack, !!chain);
    // Stays as it was opened, so that a refusal can be read although it takes the write access away.
    const [opened, setOpened] = useState<StackConversion | null>(null);
    const route = stackRoute(stack);
    const busy = useIsMutating({ mutationKey: convertKey(route) }) > 0;
    // Undefined until GitHub answered, and when it could not.
    const conversion = chain && existing !== undefined ? stackConversion(chain, existing) : null;
    return {
        button: conversion && route && (
            <button
                type="button"
                className="step-btn convert-btn"
                aria-expanded={!!opened}
                disabled={busy}
                title="GitHub does not keep all of these PRs as one stack; as one, they can merge together"
                onClick={() => setOpened(opened ? null : conversion)}
            >
                {LABEL[conversion.kind]}
            </button>
        ),
        panel: opened && route && (
            <ConversionPanel stack={stack} route={route} conversion={opened} onClose={() => setOpened(null)} />
        ),
    };
}

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDashboardState } from "../app/DashboardProvider.tsx";
import { useWriteAccess } from "../app/writeAccess.tsx";
import { loadGitHubStack } from "../github/githubStack.ts";
import { type PrRoute, prRouteOf } from "../logic/prRoute.ts";
import type { Stack } from "../logic/stacks.ts";

export const stackRoute = (stack: Stack): PrRoute | null => prRouteOf(stack.ordered[0]?.html_url ?? "");

/** `updatedAt` is when the list was read: each refresh asks again, as GitHub's stack can change on its own. */
export const githubStackKey = (githubId: string | number | undefined, updatedAt: number | null, stack: Stack) => [
    "github-stack",
    githubId,
    updatedAt,
    stack.ordered[0]?.repoFullName,
    stack.ordered.map((node) => node.number),
];

/** What GitHub keeps of an inferred stack, found by its bottom PR. Read only when `wanted` and writes are open. */
export function useGitHubStack(stack: Stack, wanted: boolean) {
    const { github, updatedAt } = useDashboardState();
    const route = stackRoute(stack);
    const access = useWriteAccess(route ?? { owner: "", repo: "", number: 0 });
    const enabled = wanted && !!github && !!route && access.canWrite;
    const query = useQuery({
        queryKey: githubStackKey(github?.id, updatedAt, stack),
        enabled,
        // Keeps the buttons in place while a refresh asks again.
        placeholderData: keepPreviousData,
        queryFn: () => {
            if (!github || !route) throw new Error("Not signed in");
            return loadGitHubStack(github.client, route);
        },
    });
    // A disabled query still hands out what another one read.
    return { data: enabled ? query.data : undefined };
}

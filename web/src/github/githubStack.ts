import type { GitHubStack } from "../logic/githubStack.ts";
import type { PrRoute } from "../logic/prRoute.ts";
import type { GitHubClient } from "./client.ts";

interface StackJson {
    number: number;
    open: boolean;
    pull_requests: { number: number; state: string }[];
}

const toStack = ({ number, pull_requests }: StackJson): GitHubStack => ({
    number,
    open: pull_requests.filter((pr) => pr.state === "open").map((pr) => pr.number),
});

/** The GitHub stack the PR is in, or null. */
export async function loadGitHubStack(client: GitHubClient, route: PrRoute): Promise<GitHubStack | null> {
    const { data } = await client.request("GET /repos/{owner}/{repo}/stacks", {
        owner: route.owner,
        repo: route.repo,
        pull_request: route.number,
    });
    const stack = data.find((candidate) => candidate.open);
    return stack ? toStack(stack) : null;
}

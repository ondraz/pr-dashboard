import type { GitHubStack, StackConversion } from "../logic/githubStack.ts";
import type { PrRoute } from "../logic/prRoute.ts";
import { type GitHubClient, writeError } from "./client.ts";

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

/** Makes the GitHub stack, or adds to it. GitHub refuses PRs that do not form one line. */
export async function convertStack(
    client: GitHubClient,
    { owner, repo }: Pick<PrRoute, "owner" | "repo">,
    conversion: StackConversion,
): Promise<GitHubStack> {
    const pull_requests = conversion.prs.map((pr) => pr.number);
    try {
        const { data } =
            conversion.kind === "create"
                ? await client.request("POST /repos/{owner}/{repo}/stacks", { owner, repo, pull_requests })
                : await client.request("POST /repos/{owner}/{repo}/stacks/{stack_number}/add", {
                      owner,
                      repo,
                      stack_number: conversion.stack,
                      pull_requests,
                  });
        return toStack(data);
    } catch (error) {
        throw writeError(error);
    }
}

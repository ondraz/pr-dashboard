/** A stack as GitHub itself keeps it, with its open PRs, bottom first. */
export interface GitHubStack {
    number: number;
    open: number[];
}

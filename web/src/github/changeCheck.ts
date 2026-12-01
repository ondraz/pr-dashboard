import type { ChangeFingerprint, ProbeData } from "../logic/fingerprint.ts";
import { type SearchName, tabSearches } from "../logic/tabs.ts";
import { type GitHubClient, graphql } from "./client.ts";
import { changeProbeQuery } from "./documents.ts";

const SEARCHES: readonly SearchName[] = ["mine", "requested", "reviewed"];

/**
 * GitHub has no push API a page can subscribe to, so live mode reads the three tabs' searches every
 * few seconds, one cheap query each and all at once, and refreshes only when the fingerprint moves.
 * `fingerprint` keeps what it learned about mergeability between reads, so pass the same one each
 * time.
 */
export async function readChangeFingerprint(
    client: GitHubClient,
    login: string,
    fingerprint: ChangeFingerprint,
): Promise<string> {
    const searches = tabSearches(login);
    const parts = await Promise.all(
        SEARCHES.map(async (name) => {
            const { data } = await graphql(client, changeProbeQuery, {
                ...searches,
                withMine: name === "mine",
                withRequested: name === "requested",
                withReviewed: name === "reviewed",
            });
            return [name, data[name] ?? null] as const;
        }),
    );
    const data: ProbeData = Object.fromEntries(parts);
    return fingerprint.read(data);
}

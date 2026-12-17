/** Shows only the picked authors, or everyone but them; nobody picked shows everyone. */
export interface AuthorFilter {
    mode: "only" | "hide";
    authors: readonly string[];
}

export interface AuthorCount {
    author: string;
    count: number;
}

interface Authored {
    user?: { login?: string } | null;
}

export const ALL_AUTHORS: AuthorFilter = { mode: "only", authors: [] };

const TOP_AUTHORS = 8;

/** GitHub shows a deleted account's PRs as `ghost`'s. */
function authorOf(pr: Authored): string {
    return pr.user?.login ?? "ghost";
}

export function filterAuthors<P extends Authored>(prs: readonly P[], filter: AuthorFilter): P[] {
    if (!filter.authors.length) return [...prs];
    return prs.filter((pr) => filter.authors.includes(authorOf(pr)) === (filter.mode === "only"));
}

/** Adds or removes `author`; picking in the other mode starts over with just them. */
export function toggleAuthor(filter: AuthorFilter, mode: AuthorFilter["mode"], author: string): AuthorFilter {
    if (filter.mode !== mode) return { mode, authors: [author] };
    const authors = filter.authors.includes(author)
        ? filter.authors.filter((picked) => picked !== author)
        : [...filter.authors, author];
    return { mode, authors };
}

/** The authors of `prs`, most PRs first, and any picked one without a PR here, so it can be unpicked. */
export function authorCounts(prs: readonly Authored[], filter: AuthorFilter): AuthorCount[] {
    const counts = new Map(filter.authors.map((author) => [author, 0]));
    for (const pr of prs) counts.set(authorOf(pr), (counts.get(authorOf(pr)) ?? 0) + 1);
    return [...counts]
        .map(([author, count]) => ({ author, count }))
        .sort((a, b) => b.count - a.count || a.author.localeCompare(b.author));
}

/** The authors to show before "more" is opened: the first few, and every picked one. */
export function topAuthors(counts: readonly AuthorCount[], filter: AuthorFilter): AuthorCount[] {
    return counts.filter(({ author }, i) => i < TOP_AUTHORS || filter.authors.includes(author));
}

/** The filter as stored; anything else reads as everyone. */
export function parseAuthorFilter(stored: string | null): AuthorFilter {
    if (!stored) return ALL_AUTHORS;
    try {
        const { mode, authors } = JSON.parse(stored) ?? {};
        if ((mode !== "only" && mode !== "hide") || !Array.isArray(authors)) return ALL_AUTHORS;
        return { mode, authors: authors.filter((author) => typeof author === "string") };
    } catch {
        return ALL_AUTHORS;
    }
}

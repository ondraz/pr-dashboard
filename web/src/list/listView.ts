import { useCallback, useState } from "react";
import { readStored, usePersistedChoice, writeStored } from "../app/storage.ts";
import { type AuthorFilter, parseAuthorFilter } from "../logic/authors.ts";
import type { AgeFilter, StatusFilter } from "../logic/filters.ts";
import { TABS, type Tab } from "../logic/tabs.ts";

export type Grouping = "repo" | "feature";

function useAuthorFilter(): [AuthorFilter, (filter: AuthorFilter) => void] {
    const [filter, setFilter] = useState(() => parseAuthorFilter(readStored("author_filter")));
    const update = useCallback((next: AuthorFilter) => {
        writeStored("author_filter", JSON.stringify(next));
        setFilter(next);
    }, []);
    return [filter, update];
}

/** The list's tab, filters and grouping, remembered across reloads; a PR page reads them for `[` and `]`. */
export function useListView() {
    const [tab, setTab] = usePersistedChoice<Tab>("tab", TABS, "mine");
    const [status, setStatus] = usePersistedChoice<StatusFilter>("status_filter", ["all", "open", "draft"], "all");
    const [age, setAge] = usePersistedChoice<AgeFilter>("age_filter", ["recent", "all"], "recent");
    const [grouping, setGrouping] = usePersistedChoice<Grouping>("grouping", ["repo", "feature"], "repo");
    const [authors, setAuthors] = useAuthorFilter();
    return { tab, setTab, status, setStatus, age, setAge, grouping, setGrouping, authors, setAuthors };
}

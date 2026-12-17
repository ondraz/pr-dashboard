import { useState } from "react";
import { ALL_AUTHORS, type AuthorCount, type AuthorFilter, toggleAuthor, topAuthors } from "../logic/authors.ts";

/** Every author on the tab: their name shows only them, the × beside it hides them. */
export function AuthorBar({
    counts,
    filter,
    onChange,
}: {
    counts: readonly AuthorCount[];
    filter: AuthorFilter;
    onChange: (filter: AuthorFilter) => void;
}) {
    const [expanded, setExpanded] = useState(false);
    if (!counts.length) return null;
    const top = topAuthors(counts, filter);
    const more = counts.length - top.length;
    return (
        // biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out as this flex row
        <div className="filter-bar author-bar" role="group" aria-label="Authors">
            {(expanded ? counts : top).map(({ author, count }) => {
                const picked = filter.authors.includes(author) ? filter.mode : null;
                return (
                    <span key={author} className={`author-chip${picked ? ` ${picked}` : ""}`}>
                        <button
                            type="button"
                            className="author-name"
                            aria-pressed={picked === "only"}
                            title={`Show only ${author}`}
                            onClick={() => onChange(toggleAuthor(filter, "only", author))}
                        >
                            {author} <span className="author-count">{count}</span>
                        </button>
                        <button
                            type="button"
                            className="author-hide"
                            aria-pressed={picked === "hide"}
                            aria-label={`Hide ${author}`}
                            title={`Hide ${author}`}
                            onClick={() => onChange(toggleAuthor(filter, "hide", author))}
                        >
                            ×
                        </button>
                    </span>
                );
            })}
            {more > 0 && (
                <button
                    type="button"
                    className="filter-btn"
                    aria-expanded={expanded}
                    onClick={() => setExpanded(!expanded)}
                >
                    {expanded ? "Show less" : `+${more} more`}
                </button>
            )}
            {filter.authors.length > 0 && (
                <button type="button" className="filter-btn" onClick={() => onChange(ALL_AUTHORS)}>
                    Clear
                </button>
            )}
        </div>
    );
}

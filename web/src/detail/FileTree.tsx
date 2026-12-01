import type { ReactNode } from "react";
import { DiffAddedIcon, DiffModifiedIcon, DiffRemovedIcon, DiffRenamedIcon } from "../list/icons.tsx";
import type { ChangedFile, FileTreeNode } from "../logic/diff.ts";

/** What happened to a file, as GitHub marks it beside the file's name. */
const STATUS: Record<ChangedFile["status"], { icon: ReactNode; label: string }> = {
    added: { icon: <DiffAddedIcon />, label: "Added" },
    removed: { icon: <DiffRemovedIcon />, label: "Deleted" },
    modified: { icon: <DiffModifiedIcon />, label: "Modified" },
    changed: { icon: <DiffModifiedIcon />, label: "Mode changed" },
    unchanged: { icon: <DiffModifiedIcon />, label: "Unchanged" },
    renamed: { icon: <DiffRenamedIcon />, label: "Moved" },
    copied: { icon: <DiffRenamedIcon />, label: "Copied" },
};

function Nodes({ nodes, onOpen }: { nodes: readonly FileTreeNode[]; onOpen: (file: ChangedFile) => void }) {
    return (
        <ul>
            {nodes.map((node) =>
                node.file ? (
                    <li key={`file:${node.path}`}>
                        <button
                            type="button"
                            className={`tree-file status-${node.file.status}`}
                            title={node.path}
                            onClick={() => node.file && onOpen(node.file)}
                        >
                            <span className="tree-name">{node.name}</span>
                            <span
                                className="tree-mark"
                                aria-hidden="true"
                                title={
                                    node.file.previousPath
                                        ? `${STATUS[node.file.status].label} from ${node.file.previousPath}`
                                        : STATUS[node.file.status].label
                                }
                            >
                                {STATUS[node.file.status].icon}
                            </span>
                        </button>
                    </li>
                ) : (
                    <li key={`dir:${node.path}`}>
                        <details open className="tree-dir">
                            <summary title={node.path}>{node.name}</summary>
                            <Nodes nodes={node.children} onOpen={onOpen} />
                        </details>
                    </li>
                ),
            )}
        </ul>
    );
}

/** The changed files by directory, each opening its diff; the filter narrows the tree and the diffs alike. */
export function FileTree({
    tree,
    filter,
    onFilter,
    onOpen,
}: {
    tree: readonly FileTreeNode[];
    filter: string;
    onFilter: (filter: string) => void;
    onOpen: (file: ChangedFile) => void;
}) {
    return (
        <nav className="file-tree" aria-label="Changed files">
            <input
                type="search"
                className="file-filter"
                placeholder="Filter changed files"
                aria-label="Filter changed files"
                value={filter}
                onChange={(event) => onFilter(event.target.value)}
            />
            {tree.length ? <Nodes nodes={tree} onOpen={onOpen} /> : <p className="muted">No file matches.</p>}
        </nav>
    );
}

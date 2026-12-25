import { Fragment, type ReactNode } from "react";
import type { StackMember } from "../logic/layout.ts";
import type { Stack, StackName } from "../logic/stacks.ts";
import { useCollapse } from "./collapse.tsx";
import { BranchIcon, ChevronIcon } from "./icons.tsx";
import { ContextItem } from "./PrRows.tsx";

function StackLabel({ name }: { name: StackName | null }) {
    if (!name) return null;
    const title = name.declared
        ? `Named by a "Stack:" line in a PR description`
        : `Title of the bottom PR; add a "Stack: <name>" line to a PR description to name the stack`;
    return (
        <span className={`stack-name${name.declared ? "" : " stack-name-derived"}`} title={title}>
            {name.text}
        </span>
    );
}

/**
 * A stack drawn as one chain, tip first: the listed members through `renderPr`, the rest (someone
 * else's, or filtered out) as muted context.
 */
export function StackGroup<P extends { number: number }>({
    stack,
    members,
    collapseKey,
    status,
    panel,
    renderPr,
    now,
}: {
    stack: Stack;
    members: StackMember<P>[];
    collapseKey: string;
    /** What the header says about the listed members, such as their unresolved total. */
    status: ReactNode;
    /** Opened from the header, so it shows even while the stack is collapsed. */
    panel?: ReactNode;
    renderPr: (pr: P) => ReactNode;
    now: number;
}) {
    const { collapsed, headerProps } = useCollapse(collapseKey);
    return (
        <div className={`stack-group${collapsed ? " collapsed" : ""}`}>
            <div className="stack-header collapse-header" {...headerProps}>
                <ChevronIcon />
                <BranchIcon />
                <span className="stack-label">Stack of {stack.size}</span>
                <StackLabel name={stack.name} />
                {stack.rootBaseRef && <span className="stack-onto">onto {stack.rootBaseRef}</span>}
                <span className="stack-status">{status}</span>
            </div>
            {panel}
            {!collapsed && (
                <div className="stack-body">
                    {members.map((member) =>
                        member.kind === "pr" ? (
                            <Fragment key={member.pr.number}>{renderPr(member.pr)}</Fragment>
                        ) : (
                            <ContextItem key={member.node.number} node={member.node} now={now} />
                        ),
                    )}
                </div>
            )}
        </div>
    );
}

/** The PRs a stack's rows hold, leaving out the context around them. */
export function memberPrs<P>(members: readonly StackMember<P>[]): P[] {
    return members.flatMap((member) => (member.kind === "pr" ? [member.pr] : []));
}

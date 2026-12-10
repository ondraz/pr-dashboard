import { useEffect, useState } from "react";
import { useKeys } from "../app/keys.ts";
import { CheckIcon, LinkIcon } from "../list/icons.tsx";

/** Copies the PR's GitHub address, from the button or `y`, and says for a moment whether it worked. */
export function CopyGitHubLink({ url }: { url: string }) {
    const [copied, setCopied] = useState<"copied" | "failed" | null>(null);
    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(null), 1500);
        return () => clearTimeout(timer);
    }, [copied]);
    const copy = () => {
        navigator.clipboard.writeText(url).then(
            () => setCopied("copied"),
            () => setCopied("failed"),
        );
    };
    useKeys({ y: copy });
    return (
        <span className="copy-link">
            <button
                type="button"
                className="icon-btn"
                aria-label="Copy GitHub link"
                aria-keyshortcuts="y"
                title="Copy GitHub link (y)"
                onClick={copy}
            >
                {copied === "copied" ? <CheckIcon /> : <LinkIcon />}
            </button>
            {copied && (
                <span className="copy-link-note" role="status">
                    {copied === "copied" ? "GitHub link copied" : "Could not copy the link"}
                </span>
            )}
        </span>
    );
}

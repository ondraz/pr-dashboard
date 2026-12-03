import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CLI_PROJECTS_DIR, DESKTOP_SESSIONS_DIR } from "./sessions.ts";

/** The gitignored file at the repository root that holds this machine's settings. */
export const LOCAL_CONFIG_FILE = fileURLToPath(new URL("../config.local.json", import.meta.url));

/** The GitHub App the device flow signs in to. */
export interface GitHubAppConfig {
    clientId: string;
    /** Needed only to refresh the access token; without it the user signs in again when it expires. */
    clientSecret: string | null;
}

/**
 * The GitHub App's client id and secret: `PR_DASHBOARD_CLIENT_ID` and `PR_DASHBOARD_CLIENT_SECRET`,
 * else `githubAppClientId` and `githubAppClientSecret` in `config.local.json`. Null without a client
 * id, which leaves only a pasted token.
 */
export function readGitHubApp(
    env: NodeJS.ProcessEnv = process.env,
    configFile = LOCAL_CONFIG_FILE,
): GitHubAppConfig | null {
    const config = readLocalConfig(configFile);
    const clientId = env.PR_DASHBOARD_CLIENT_ID?.trim() || configString(config, "githubAppClientId", configFile);
    if (!clientId) return null;
    const clientSecret =
        env.PR_DASHBOARD_CLIENT_SECRET?.trim() || configString(config, "githubAppClientSecret", configFile);
    return { clientId, clientSecret };
}

function readLocalConfig(configFile: string): Record<string, unknown> | null {
    let text: string;
    try {
        text = readFileSync(configFile, "utf8");
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
    }
    try {
        return JSON.parse(text) as Record<string, unknown> | null;
    } catch (error) {
        throw new Error(`${configFile}: ${error instanceof Error ? error.message : String(error)}`);
    }
}

function configString(config: Record<string, unknown> | null, key: string, configFile: string): string | null {
    const value = config?.[key];
    if (value === undefined) return null;
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`${configFile}: ${key} must be a non-empty string`);
    }
    return value.trim();
}

/** Where the signed-in user's tokens are kept: `PR_DASHBOARD_AUTH_FILE`, else under the XDG config directory. */
export function authFilePath(env: NodeJS.ProcessEnv = process.env): string {
    if (env.PR_DASHBOARD_AUTH_FILE) return env.PR_DASHBOARD_AUTH_FILE;
    const configHome = env.XDG_CONFIG_HOME || join(homedir(), ".config");
    return join(configHome, "pr-dashboard", "auth.json");
}

/**
 * Where the Claude sessions are read from: the desktop app's and Claude Code's own directories, unless
 * `PR_DASHBOARD_DESKTOP_SESSIONS` or `PR_DASHBOARD_CLI_PROJECTS` point elsewhere, as the browser tests do.
 */
export function sessionDirs(env: NodeJS.ProcessEnv = process.env): { desktop: string; projects: string } {
    return {
        desktop: env.PR_DASHBOARD_DESKTOP_SESSIONS || DESKTOP_SESSIONS_DIR,
        projects: env.PR_DASHBOARD_CLI_PROJECTS || CLI_PROJECTS_DIR,
    };
}

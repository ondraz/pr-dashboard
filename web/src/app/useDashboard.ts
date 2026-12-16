import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { readChangeFingerprint } from "../github/changeCheck.ts";
import type { GitHubClient } from "../github/client.ts";
import { type DashboardData, fetchViewerLogin, loadDashboard, updateDashboard } from "../github/dashboard.ts";
import { ChangeFingerprint, changedPrs } from "../logic/fingerprint.ts";
import { LiveCheck } from "../logic/liveCheck.ts";
import { type RefreshMode, refreshInterval } from "../logic/refresh.ts";
import type { PrSessions } from "../sessions.ts";
import type { Credentials } from "./AuthProvider.tsx";
import { type Services, useServices } from "./services.tsx";
import { useLiveTicks } from "./useLiveTicks.ts";

export interface DashboardView extends DashboardData {
    login: string;
    sessions: PrSessions;
}

export interface GitHubSession {
    /** Distinct per credentials, so queries keyed by it never mix two sign-ins' data. */
    id: number;
    client: GitHubClient;
    fingerprint: ChangeFingerprint;
    login: string | null;
}

export interface Dashboard {
    github: GitHubSession | null;
    data: DashboardView | null;
    error: Error | null;
    isFetching: boolean;
    progress: string | null;
    updatedAt: number | null;
    refresh: () => void;
}

let nextSessionId = 0;

// The change check cannot see everything the list shows, such as an update to a colleague's PR under a
// stack. Once this long has passed since everything was read, the next change reads it all again.
const FULL_LOAD_MS = 10 * 60_000;

const dashboardKey = (sessionId: number | undefined) => ["dashboard", sessionId] as const;

/** `shown` with the `changed` PRs and the local sessions read again, or null when everything has to be. */
async function updateChanged(
    services: Services,
    { client }: GitHubSession,
    shown: DashboardView,
    changed: string[] | null,
): Promise<DashboardView | null> {
    if (!changed) return null;
    try {
        const [updated, sessions] = await Promise.all([
            updateDashboard(client, shown.login, shown, changed),
            services.fetchSessions(),
        ]);
        return updated && { ...updated, login: shown.login, sessions };
    } catch (error) {
        console.warn("Failed to update the changed PRs, loading everything:", error);
        return null;
    }
}

/**
 * The three tabs' data for one set of credentials, refreshed as `mode` says: on a fixed interval, whenever the
 * tab becomes visible ("on access"), or in live mode whenever the cheap change check sees a change,
 * when only the PRs that changed are read again if that is enough.
 */
export function useDashboard(credentials: Credentials | null, mode: RefreshMode): Dashboard {
    const services = useServices();
    const queryClient = useQueryClient();
    const session = useMemo<GitHubSession | null>(
        () =>
            credentials
                ? {
                      id: nextSessionId++,
                      client: services.createClient(
                          credentials.kind === "app" ? credentials.source : credentials.token,
                      ),
                      fingerprint: new ChangeFingerprint(),
                      login: null,
                  }
                : null,
        [credentials, services],
    );
    const [progress, setProgress] = useState<string | null>(null);
    const live = mode === "live";
    const interval = refreshInterval(mode);

    const query = useQuery({
        queryKey: dashboardKey(session?.id),
        enabled: !!session,
        queryFn: async (): Promise<DashboardView> => {
            if (!session) throw new Error("Not signed in");
            setProgress("Refreshing…");
            if (!session.login) {
                setProgress("Checking account…");
                session.login = await fetchViewerLogin(session.client);
            }
            const [data, sessions] = await Promise.all([
                loadDashboard(session.client, session.login, {
                    onProgress: setProgress,
                    fingerprint: live ? session.fingerprint : undefined,
                }),
                services.fetchSessions(),
            ]);
            return { ...data, login: session.login, sessions };
        },
        // Stack nodes point at each other, which the deep compare of structural sharing cannot walk.
        structuralSharing: false,
        refetchInterval: (current) => (interval > 0 && !current.state.error ? interval : false),
        refetchIntervalInBackground: true,
        refetchOnWindowFocus: mode === "0",
    });

    const fetchingRef = useRef(query.isFetching);
    fetchingRef.current = query.isFetching;
    const refetchRef = useRef(query.refetch);
    refetchRef.current = query.refetch;

    const liveCheck = useMemo(
        () =>
            session
                ? new LiveCheck({
                      probe: () => readChangeFingerprint(session.client, session.login ?? "", session.fingerprint),
                      busy: () => fetchingRef.current,
                      onChange: async (now, baseline) => {
                          const key = dashboardKey(session.id);
                          const shown = queryClient.getQueryData<DashboardView>(key);
                          const updated = shown
                              ? await updateChanged(services, session, shown, changedPrs(baseline, now))
                              : null;
                          // A refresh that started or finished meanwhile knows better.
                          if (fetchingRef.current || queryClient.getQueryData(key) !== shown) return;
                          if (updated) {
                              queryClient.setQueryData<DashboardView>(key, { ...updated, fingerprint: now });
                          }
                          if (!updated || Date.now() - updated.loadedAt > FULL_LOAD_MS) void refetchRef.current();
                      },
                  })
                : null,
        [session, queryClient, services],
    );

    useEffect(() => {
        if (live) liveCheck?.setBaseline(query.data?.fingerprint ?? null);
    }, [live, liveCheck, query.data]);

    useLiveTicks(live && query.data && !query.error ? liveCheck : null);

    return {
        github: session,
        data: query.data ?? null,
        error: query.error,
        isFetching: query.isFetching,
        progress: query.isFetching ? progress : null,
        updatedAt: query.dataUpdatedAt || null,
        refresh: () => void query.refetch(),
    };
}

import { useCallback, useRef, useState, type ReactNode } from "react";
import axios from "axios";
import ApplicationsContext from "./ApplicationsContext";
import { useAuth } from "./useAuth";
import type { Application, ApplicationStats } from "../types/DashboardPage";
import type { ApplicationsContextType } from "./ApplicationsContext";

type DashboardApplicationsPage = {
    jobs: Application[];
    hasMore: boolean;
    nextCursor: string | null;
};

type ApplicationsProviderProps = {
    children: ReactNode;
};

export const ApplicationsProvider = ({ children }: ApplicationsProviderProps) => {
    const [applicationStats, setApplicationStats] = useState<ApplicationStats | null>(null);
    const [applicationStatsLoaded, setApplicationStatsLoaded] = useState(false);
    const [dashboardApplications, setDashboardApplications] = useState<Application[]>([]);
    const [dashboardApplicationsLoaded, setDashboardApplicationsLoaded] = useState(false);
    const [hasMoreDashboardApplications, setHasMoreDashboardApplications] = useState(false);
    const [isLoadingMoreDashboardApplications, setIsLoadingMoreDashboardApplications] = useState(false);
    const [nextDashboardCursor, setNextDashboardCursor] = useState<string | null>(null);
    const dashboardCursorRef = useRef<string | null>(null);
    const dashboardRequestIdRef = useRef(0);
    const dashboardLoadInProgressRef = useRef(false);
    const dashboardRefreshInProgressRef = useRef(false);
    const loadingMoreDashboardAppsRef = useRef(false);
    const applicationStatsRequestIdRef = useRef(0);
    const applicationStatsLoadInProgressRef = useRef(false);
    const { idToken } = useAuth();

    const loadApplicationStats = useCallback(async () => {
        if (applicationStatsLoaded || applicationStatsLoadInProgressRef.current) { return; }

        const requestId = ++applicationStatsRequestIdRef.current;
        applicationStatsLoadInProgressRef.current = true;
        try {
            const { data } = await axios.get<{ stats: ApplicationStats }>(
                `${import.meta.env.VITE_API_BASE_URL}/jobs/stats`,
                {
                    headers: {
                        Authorization: `Bearer ${idToken}`
                    }
                }
            );
            if (requestId !== applicationStatsRequestIdRef.current) { return; }

            setApplicationStats(data.stats);
            setApplicationStatsLoaded(true);
        } catch (error) {
            if (requestId !== applicationStatsRequestIdRef.current) { return; }

            console.error("Failed to load application stats:", error);
            throw error;
        } finally {
            if (requestId === applicationStatsRequestIdRef.current) {
                applicationStatsLoadInProgressRef.current = false;
            }
        }
    }, [applicationStatsLoaded, idToken]);

    const loadDashboardApps = useCallback(async (force = false) => {
        if (dashboardApplicationsLoaded && !force) { return; }
        if (dashboardLoadInProgressRef.current && !force) { return; }

        const requestId = ++dashboardRequestIdRef.current;
        dashboardLoadInProgressRef.current = true;
        dashboardRefreshInProgressRef.current = true;

        if (force) {
            applicationStatsRequestIdRef.current++;
            applicationStatsLoadInProgressRef.current = false;
            setApplicationStats(null);
            setApplicationStatsLoaded(false);
            loadingMoreDashboardAppsRef.current = false;
            setIsLoadingMoreDashboardApplications(false);
        }

        try {
            const { data } = await axios.get<DashboardApplicationsPage>(
                `${import.meta.env.VITE_API_BASE_URL}/jobs`,
                {
                    headers: {
                        Authorization: `Bearer ${idToken}`
                    },
                    params: {
                        limit: 20
                    }
                }
            );

            if (requestId !== dashboardRequestIdRef.current) { return; }

            setDashboardApplications(data.jobs);
            setDashboardApplicationsLoaded(true);
            setHasMoreDashboardApplications(data.hasMore);
            setNextDashboardCursor(data.nextCursor);
            dashboardCursorRef.current = data.nextCursor;
        } catch (error) {
            console.error("Failed to load dashboard applications:", error);
            throw error;
        } finally {
            if (requestId === dashboardRequestIdRef.current) {
                dashboardLoadInProgressRef.current = false;
                dashboardRefreshInProgressRef.current = false;
            }
        }
    }, [dashboardApplicationsLoaded, idToken]);

    const loadMoreDashboardApps = useCallback(async () => {
        const cursor = nextDashboardCursor;

        if (
            !hasMoreDashboardApplications ||
            !cursor ||
            cursor !== dashboardCursorRef.current ||
            dashboardRefreshInProgressRef.current ||
            loadingMoreDashboardAppsRef.current
        ) {
            return;
        }

        const requestId = dashboardRequestIdRef.current;
        loadingMoreDashboardAppsRef.current = true;
        setIsLoadingMoreDashboardApplications(true);

        try {
            const { data } = await axios.get<DashboardApplicationsPage>(
                `${import.meta.env.VITE_API_BASE_URL}/jobs`,
                {
                    headers: {
                        Authorization: `Bearer ${idToken}`
                    },
                    params: {
                        limit: 20,
                        cursor
                    }
                }
            );

            if (requestId !== dashboardRequestIdRef.current) { return; }

            setDashboardApplications((current) => {
                const loadedIds = new Set(current.map((application) => application.id));
                return [
                    ...current,
                    ...data.jobs.filter((application) => {
                        if (loadedIds.has(application.id)) { return false; }

                        loadedIds.add(application.id);
                        return true;
                    })
                ];
            });
            setHasMoreDashboardApplications(data.hasMore);
            setNextDashboardCursor(data.nextCursor);
            dashboardCursorRef.current = data.nextCursor;
        } catch (error) {
            console.error("Failed to load more dashboard applications:", error);
            throw error;
        } finally {
            if (requestId === dashboardRequestIdRef.current) {
                loadingMoreDashboardAppsRef.current = false;
                setIsLoadingMoreDashboardApplications(false);
            }
        }
    }, [hasMoreDashboardApplications, idToken, nextDashboardCursor]);

    const contextValue: ApplicationsContextType = {
        applicationStats,
        applicationStatsLoaded,
        loadApplicationStats,
        dashboardApplications,
        dashboardApplicationsLoaded,
        hasMoreDashboardApplications,
        isLoadingMoreDashboardApplications,
        loadDashboardApps,
        loadMoreDashboardApps
    };

    return (
        <ApplicationsContext.Provider value={contextValue}>
            {children}
        </ApplicationsContext.Provider>
    );
};

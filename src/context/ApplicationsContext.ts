import { createContext } from "react";
import type { Application, ApplicationStats } from "../types/DashboardPage";

export type ApplicationsContextType = {
    applicationStats: ApplicationStats | null;
    applicationStatsLoaded: boolean;
    loadApplicationStats: () => Promise<void>;
    dashboardApplications: Application[];
    dashboardApplicationsLoaded: boolean;
    hasMoreDashboardApplications: boolean;
    isLoadingMoreDashboardApplications: boolean;
    loadDashboardApps: (force?: boolean) => Promise<void>;
    loadMoreDashboardApps: () => Promise<void>;
};

const ApplicationsContext = createContext<ApplicationsContextType | null>(null);

export default ApplicationsContext;

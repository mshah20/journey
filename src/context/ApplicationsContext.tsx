import { createContext, useContext, useState } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";
import type { Application } from "../types/DashboardPage";

type ApplicationsContextType = {
    applications: Application[];
    applicationsLoaded: boolean;
    loadApps: (force?: boolean) => Promise<void>;
}

type ApplicationsProviderProps = {
    children: React.ReactNode;
}

const ApplicationsContext = createContext<ApplicationsContextType | null>(null)

export const ApplicationsProvider = ({ children }: ApplicationsProviderProps) => {
    const [applications, setApplications] = useState<Application[]>([])
    const [applicationsLoaded, setApplicationsLoaded] = useState(false)
    const { idToken } = useAuth()

    const fetchApplications = async () => {
        try {
            const { data } = await axios.get<{ jobs: Application[] }>(`${import.meta.env.VITE_API_BASE_URL}/jobs`, {
                headers: {
                    Authorization: `Bearer ${idToken}`
                }
            });

            return data.jobs

        } catch (error: any) {
            console.error(error)
            throw error
        } 
    }

    const loadApps = async (force = false) => {
        try {
            if (applicationsLoaded && !force) { return }

            const apps = await fetchApplications()
            console.log("Loaded apps")
            setApplications(apps ?? [])
            setApplicationsLoaded(true)
        } catch (error: any) {
            console.error("Failed to load applications:", error)
            throw error
        }        
    }   

    return (
        <ApplicationsContext.Provider 
            value={{ applications, applicationsLoaded, loadApps }}
        >
            {children}
        </ApplicationsContext.Provider>
    )
}

export const useApplications = () => {
    const ctx = useContext(ApplicationsContext)

    if (!ctx) {
        throw new Error("useApplications must be used inside a ApplicationsProvider")
    }

    return ctx
}

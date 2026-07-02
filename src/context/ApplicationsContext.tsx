import { createContext, useContext, useState } from "react";

type ApplicationsContextType = {
    applications: any[]
    setApplications: React.Dispatch<React.SetStateAction<any[]>>
}

type ApplicationsProviderProps = {
    children: React.ReactNode;
  };
  

const ApplicationsContext = createContext<ApplicationsContextType | null>(null)

export const ApplicationsProvider = ({ children }: ApplicationsProviderProps) => {
    const [applications, setApplications] = useState<any[]>([]);

    return (
        <ApplicationsContext.Provider value={{ applications, setApplications }}>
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

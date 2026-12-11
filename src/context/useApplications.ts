import { useContext } from "react";
import ApplicationsContext from "./ApplicationsContext";

export const useApplications = () => {
    const context = useContext(ApplicationsContext);

    if (!context) {
        throw new Error("useApplications must be used inside an ApplicationsProvider");
    }

    return context;
};

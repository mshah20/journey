import { ApplicationsProvider } from "./ApplicationsContext";
import { BoardsProvider } from "./BoardsContext";
import { AuthProvider } from "./AuthContext";

export const AppProviders = ({ children }: { children: React.ReactNode }) => {
  return (
        <AuthProvider>
            <ApplicationsProvider>
                <BoardsProvider>
                    {children}
                </BoardsProvider>
            </ApplicationsProvider>
        </AuthProvider>        
    )
}

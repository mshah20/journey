import { ApplicationsProvider } from "./ApplicationsContext";
import { BoardsProvider } from "./BoardsContext";

export const AppProviders = ({ children }: { children: React.ReactNode }) => {
  return (
        <ApplicationsProvider>
            <BoardsProvider>
                {children}
            </BoardsProvider>
        </ApplicationsProvider>
    )
}

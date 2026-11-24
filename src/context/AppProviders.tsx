import { ApplicationsProvider } from "./ApplicationsContext";
import { BoardsProvider } from "./BoardsContext";
import { AuthProvider, useAuth } from "./AuthContext";

const UserDataProviders = ({ children }: { children: React.ReactNode }) => {
  const { idToken } = useAuth();

  return (
    <ApplicationsProvider key={idToken ?? "signed-out"}>
      <BoardsProvider>
        {children}
      </BoardsProvider>
    </ApplicationsProvider>
  );
};

export const AppProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <AuthProvider>
      <UserDataProviders>
        {children}
      </UserDataProviders>
    </AuthProvider>
  );
};

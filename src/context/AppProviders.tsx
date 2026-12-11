import { ApplicationsProvider } from "./ApplicationsProvider";
import { BoardsProvider } from "./BoardsProvider";
import { AuthProvider } from "./AuthProvider";
import { useAuth } from "./useAuth";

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

import { createContext, type Dispatch, type SetStateAction } from "react";

export type AuthContextType = {
    idToken: string | null;
    setIdToken: Dispatch<SetStateAction<string | null>>;
    login: (token: string) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export default AuthContext;

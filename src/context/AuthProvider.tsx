import { useState, type ReactNode } from "react";
import AuthContext from "./AuthContext";

type AuthProviderProps = {
    children: ReactNode;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [idToken, setIdToken] = useState<string | null>(
        () => localStorage.getItem("idToken")
    );

    const login = (token: string) => {
        localStorage.setItem("idToken", token);
        setIdToken(token);
    };

    const logout = () => {
        localStorage.removeItem("idToken");
        setIdToken(null);
    };

    return (
        <AuthContext.Provider
            value={{
                idToken,
                setIdToken,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

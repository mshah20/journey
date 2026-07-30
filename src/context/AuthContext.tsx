import { createContext, useContext, useState } from "react";

type AuthContextType = {
    idToken: string | null;
    setIdToken: React.Dispatch<React.SetStateAction<string | null>>;
    login: (token: string) => void;
    logout: () => void;
};

type AuthProviderProps = {
    children: React.ReactNode;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [idToken, setIdToken] = useState<string | null>(
        () => localStorage.getItem("idToken")
    )

    const login = (token: string) => {
        localStorage.setItem("idToken", token)
        setIdToken(token)
    }

    const logout = () => {
        localStorage.removeItem("idToken")
        setIdToken(null)
    }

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

export const useAuth = () => {
    const ctx = useContext(AuthContext)

    if (!ctx) {
        throw new Error("useAuth must be used inside an AuthProvider");
    }

    return ctx
}
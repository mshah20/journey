import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider } from "../../context/AuthProvider";
import { useAuth } from "../../context/useAuth";

const AuthProbe = () => {
    const { idToken, login, logout } = useAuth();

    return (
        <>
            <output data-testid="id-token">{idToken ?? "null"}</output>
            <button onClick={() => login("new-id-token")}>Log in</button>
            <button onClick={logout}>Log out</button>
        </>
    );
};

const renderProvider = () => render(
    <AuthProvider>
        <AuthProbe />
    </AuthProvider>
);

describe("AuthProvider", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    it("initializes the context from a token already in localStorage", () => {
        localStorage.setItem("idToken", "saved-id-token");

        renderProvider();

        expect(screen.getByTestId("id-token")).toHaveTextContent("saved-id-token");
    });

    it("starts with a null token when localStorage has no saved token", () => {
        renderProvider();

        expect(screen.getByTestId("id-token")).toHaveTextContent("null");
    });

    it("persists a login token and updates consumers", async () => {
        const user = userEvent.setup();
        renderProvider();

        await user.click(screen.getByRole("button", { name: "Log in" }));

        expect(screen.getByTestId("id-token")).toHaveTextContent("new-id-token");
        expect(localStorage.getItem("idToken")).toBe("new-id-token");
    });

    it("replaces an existing token when logging in again", async () => {
        const user = userEvent.setup();
        localStorage.setItem("idToken", "old-id-token");
        renderProvider();

        await user.click(screen.getByRole("button", { name: "Log in" }));

        expect(screen.getByTestId("id-token")).toHaveTextContent("new-id-token");
        expect(localStorage.getItem("idToken")).toBe("new-id-token");
    });

    it("clears the token from context and localStorage on logout", async () => {
        const user = userEvent.setup();
        localStorage.setItem("idToken", "saved-id-token");
        renderProvider();

        await user.click(screen.getByRole("button", { name: "Log out" }));

        expect(screen.getByTestId("id-token")).toHaveTextContent("null");
        expect(localStorage.getItem("idToken")).toBeNull();
    });
});

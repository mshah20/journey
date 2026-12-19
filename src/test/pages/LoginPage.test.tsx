import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import LoginPage from "../../pages/LoginPage";

const pageMocks = vi.hoisted(() => ({
    login: vi.fn(),
    navigate: vi.fn(),
}));

vi.mock("axios", () => ({
    default: {
        post: vi.fn(),
        isAxiosError: (error: unknown) =>
            typeof error === "object" &&
            error !== null &&
            "isAxiosError" in error &&
            error.isAxiosError === true,
    },
}));

vi.mock("react-router", () => ({
    useNavigate: () => pageMocks.navigate,
}));

vi.mock("../../context/useAuth", () => ({
    useAuth: () => ({ login: pageMocks.login }),
}));

const createApiError = (message: string) => Object.assign(new Error(message), {
    isAxiosError: true,
    response: { status: 401, data: { message } },
});

const getPasswordInput = () => document.querySelector<HTMLInputElement>('input[type="password"]')!;

describe("LoginPage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(axios.post).mockReset();
        vi.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("submits credentials, stores the returned token through auth, and navigates to the dashboard", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.post).mockResolvedValueOnce({
            data: { idToken: "new-id-token" },
        } as never);
        render(<LoginPage />);

        await user.type(screen.getByRole("textbox"), "person@example.com");
        await user.type(getPasswordInput(), "correct-password");
        await user.click(screen.getByRole("button", { name: "Log In" }));

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledWith(
                expect.stringMatching(/\/login$/),
                { email: "person@example.com", password: "correct-password" }
            );
            expect(pageMocks.login).toHaveBeenCalledWith("new-id-token");
            expect(pageMocks.navigate).toHaveBeenCalledWith("/dashboard");
        });
    });

    it("submits when Enter is pressed and includes the current field values", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.post).mockResolvedValueOnce({
            data: { idToken: "enter-id-token" },
        } as never);
        render(<LoginPage />);

        await user.type(screen.getByRole("textbox"), "enter@example.com");
        await user.type(getPasswordInput(), "enter-password");
        fireEvent.keyDown(window, { key: "Enter" });

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledOnce();
            expect(axios.post).toHaveBeenCalledWith(
                expect.stringMatching(/\/login$/),
                { email: "enter@example.com", password: "enter-password" }
            );
        });
    });

    it("shows the API error and does not authenticate when login fails", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.post).mockRejectedValueOnce(createApiError("Invalid email or password."));
        render(<LoginPage />);

        await user.click(screen.getByRole("button", { name: "Log In" }));

        expect(await screen.findByText("Invalid email or password.")).toBeInTheDocument();
        expect(pageMocks.login).not.toHaveBeenCalled();
        expect(pageMocks.navigate).not.toHaveBeenCalled();
    });

    it("shows a fallback error when the login request has no API response", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.post).mockRejectedValueOnce(new Error("Network unavailable"));
        render(<LoginPage />);

        await user.click(screen.getByRole("button", { name: "Log In" }));

        expect(await screen.findByText("Unable to log in. Please try again.")).toBeInTheDocument();
        expect(pageMocks.login).not.toHaveBeenCalled();
        expect(pageMocks.navigate).not.toHaveBeenCalled();
    });

    it("links to password reset", () => {
        render(<LoginPage />);

        expect(screen.getByRole("link", { name: "Forgot password?" })).toHaveAttribute(
            "href",
            "/reset-password"
        );
    });
});

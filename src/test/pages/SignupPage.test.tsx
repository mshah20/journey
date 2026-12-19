import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import SignupPage from "../../pages/SignupPage";

const pageMocks = vi.hoisted(() => ({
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

const createApiError = (message: string) => Object.assign(new Error(message), {
    isAxiosError: true,
    response: { status: 400, data: { message } },
});

const getPasswordInput = () => document.querySelector<HTMLInputElement>('input[type="password"]')!;

describe("SignupPage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(axios.post).mockReset();
        vi.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("submits the signup details and navigates to login on success", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.post).mockResolvedValueOnce({ data: {} } as never);
        render(<SignupPage />);

        await user.type(screen.getByRole("textbox"), "new@example.com");
        await user.type(getPasswordInput(), "strong-password");
        await user.click(screen.getByRole("button", { name: "Sign Up" }));

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledWith(
                expect.stringMatching(/\/signup$/),
                { email: "new@example.com", password: "strong-password" }
            );
            expect(pageMocks.navigate).toHaveBeenCalledWith("/login");
        });
    });

    it("shows the API error and stays on the signup page when account creation fails", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.post).mockRejectedValueOnce(createApiError("An account already exists."));
        render(<SignupPage />);

        await user.click(screen.getByRole("button", { name: "Sign Up" }));

        expect(await screen.findByText("An account already exists.")).toBeInTheDocument();
        expect(pageMocks.navigate).not.toHaveBeenCalled();
    });

    it("shows a fallback message when signup fails without an API response", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.post).mockRejectedValueOnce(new Error("Network unavailable"));
        render(<SignupPage />);

        await user.click(screen.getByRole("button", { name: "Sign Up" }));

        expect(await screen.findByText("Unable to sign up. Please try again.")).toBeInTheDocument();
        expect(pageMocks.navigate).not.toHaveBeenCalled();
    });
});

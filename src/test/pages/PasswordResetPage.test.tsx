import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import PasswordResetPage from "../../pages/PasswordResetPage";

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

const createApiError = (message: string) => Object.assign(new Error(message), {
    isAxiosError: true,
    response: { status: 500, data: { message } },
});

describe("PasswordResetPage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(axios.post).mockReset();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("requires a valid email address and links back to login", () => {
        render(<PasswordResetPage />);

        expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
        expect(screen.getByLabelText("Email")).toBeRequired();
        expect(screen.getByRole("link", { name: "Back to Log In" })).toHaveAttribute("href", "/login");
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("sends the reset email, prevents duplicate submission while pending, and shows success", async () => {
        const user = userEvent.setup();
        let resolveRequest!: (response: { data: { message: string } }) => void;
        const pendingRequest = new Promise<{ data: { message: string } }>((resolve) => {
            resolveRequest = resolve;
        });
        vi.mocked(axios.post).mockReturnValueOnce(pendingRequest as never);
        render(<PasswordResetPage />);

        await user.type(screen.getByLabelText("Email"), "person@example.com");
        await user.click(screen.getByRole("button", { name: "Send Reset Link" }));

        const pendingButton = screen.getByRole("button", { name: "Sending..." });
        expect(pendingButton).toBeDisabled();
        expect(axios.post).toHaveBeenCalledWith(
            expect.stringMatching(/\/reset-password$/),
            { email: "person@example.com" }
        );

        await user.click(pendingButton);
        expect(axios.post).toHaveBeenCalledOnce();

        await act(async () => {
            resolveRequest({ data: { message: "Check your email for a reset link." } });
            await pendingRequest;
        });

        expect(screen.getByRole("status")).toHaveTextContent("Check your email for a reset link.");
        expect(screen.getByRole("button", { name: "Send Reset Link" })).toBeEnabled();
    });

    it("shows an API error and re-enables submission after the request fails", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.post).mockRejectedValueOnce(createApiError("No account found for that email."));
        render(<PasswordResetPage />);

        await user.type(screen.getByLabelText("Email"), "missing@example.com");
        await user.click(screen.getByRole("button", { name: "Send Reset Link" }));

        expect(await screen.findByText("No account found for that email.")).toBeInTheDocument();
        await waitFor(() => {
            expect(screen.getByRole("button", { name: "Send Reset Link" })).toBeEnabled();
        });
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("shows a fallback error when the reset request fails without an API message", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.post).mockRejectedValueOnce(new Error("Network unavailable"));
        render(<PasswordResetPage />);

        await user.type(screen.getByLabelText("Email"), "person@example.com");
        await user.click(screen.getByRole("button", { name: "Send Reset Link" }));

        expect(await screen.findByText("Unable to send a password reset email. Please try again."))
            .toBeInTheDocument();
        await waitFor(() => {
            expect(screen.getByRole("button", { name: "Send Reset Link" })).toBeEnabled();
        });
    });

    it("prevents submitting the form when the required email is empty", async () => {
        const user = userEvent.setup();
        render(<PasswordResetPage />);

        await user.click(screen.getByRole("button", { name: "Send Reset Link" }));

        expect(axios.post).not.toHaveBeenCalled();
    });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NavBar from "../../components/NavBar";

const navMocks = vi.hoisted(() => ({
    logout: vi.fn(),
    navigate: vi.fn(),
}));

vi.mock("react-router", () => ({
    useNavigate: () => navMocks.navigate,
}));

vi.mock("../../context/useAuth", () => ({
    useAuth: () => ({ logout: navMocks.logout }),
}));

describe("NavBar", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it.each([
        ["Dashboard", "/dashboard"],
        ["My Boards", "/boards"],
        ["Stats", "/stats"],
    ])("navigates to %s when its button is clicked", async (label, path) => {
        const user = userEvent.setup();
        render(<NavBar />);

        await user.click(screen.getByRole("button", { name: label }));

        expect(navMocks.navigate).toHaveBeenCalledWith(path);
        expect(navMocks.logout).not.toHaveBeenCalled();
    });

    it("logs out and navigates to the landing page", async () => {
        const user = userEvent.setup();
        render(<NavBar />);

        await user.click(screen.getByRole("button", { name: "Log Out" }));

        expect(navMocks.logout).toHaveBeenCalledOnce();
        expect(navMocks.navigate).toHaveBeenCalledWith("/");
        expect(navMocks.logout.mock.invocationCallOrder[0])
            .toBeLessThan(navMocks.navigate.mock.invocationCallOrder[0]);
    });
});

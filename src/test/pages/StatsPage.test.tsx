import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import StatsPage from "../../pages/StatsPage";

const pageMocks = vi.hoisted(() => ({
    idToken: "test-id-token" as string | null,
    applicationStats: null as {
        total: number;
        applied: number;
        rejected: number;
        offered: number;
        accepted: number;
    } | null,
    applicationStatsLoaded: false,
    loadApplicationStats: vi.fn(),
    navigate: vi.fn(),
}));

vi.mock("axios", () => ({
    default: {
        isAxiosError: (error: unknown) =>
            typeof error === "object" &&
            error !== null &&
            "isAxiosError" in error &&
            error.isAxiosError === true,
    },
}));

const createApiError = (message: string, status = 500) => Object.assign(new Error(message), {
    isAxiosError: true,
    response: { status, data: { message } },
});

vi.mock("react-router", () => ({
    useNavigate: () => pageMocks.navigate,
}));

vi.mock("../../context/useAuth", () => ({
    useAuth: () => ({ idToken: pageMocks.idToken }),
}));

vi.mock("../../context/useApplications", () => ({
    useApplications: () => ({
        applicationStats: pageMocks.applicationStats,
        applicationStatsLoaded: pageMocks.applicationStatsLoaded,
        loadApplicationStats: pageMocks.loadApplicationStats,
    }),
}));

vi.mock("../../components/NavBar", () => ({
    default: () => null,
}));

vi.mock("recharts", () => ({
    ResponsiveContainer: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    PieChart: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    Pie: ({
        data,
        children,
    }: {
        data: Array<{ name: string; value: number }>;
        children: ReactNode;
    }) => (
        <div data-testid="pie-data">
            {data.map(({ name, value }) => `${name}: ${value}`).join(" ")}
            {children}
        </div>
    ),
    Cell: () => null,
}));

describe("StatsPage", () => {
    beforeEach(() => {
        pageMocks.idToken = "test-id-token";
        pageMocks.applicationStats = null;
        pageMocks.applicationStatsLoaded = false;
        vi.clearAllMocks();
        pageMocks.loadApplicationStats.mockReset().mockResolvedValue(undefined);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("loads statistics while showing the loading state", () => {
        const { container } = render(<StatsPage />);

        expect(pageMocks.loadApplicationStats).toHaveBeenCalledOnce();
        expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Statistics" })).not.toBeInTheDocument();
    });

    it("displays the current totals and chart breakdown when statistics are loaded", () => {
        pageMocks.applicationStats = {
            total: 13,
            applied: 7,
            rejected: 2,
            offered: 3,
            accepted: 1,
        };
        pageMocks.applicationStatsLoaded = true;
        render(<StatsPage />);

        expect(screen.getByRole("heading", { name: "Statistics" })).toBeInTheDocument();
        expect(screen.getByText("13")).toBeInTheDocument();
        expect(screen.getByText("7")).toBeInTheDocument();
        expect(screen.getByText("2")).toBeInTheDocument();
        expect(screen.getByText("3")).toBeInTheDocument();
        expect(screen.getByText("1")).toBeInTheDocument();
        expect(screen.getByTestId("pie-data")).toHaveTextContent(
            "Applied: 7 Rejected: 2 Offered: 3 Accepted: 1"
        );
        expect(pageMocks.loadApplicationStats).not.toHaveBeenCalled();
    });

    it("shows zero counts when the loaded account has no applications", () => {
        pageMocks.applicationStats = {
            total: 0,
            applied: 0,
            rejected: 0,
            offered: 0,
            accepted: 0,
        };
        pageMocks.applicationStatsLoaded = true;
        render(<StatsPage />);

        expect(screen.getAllByText("0")).toHaveLength(5);
        expect(screen.getByTestId("pie-data")).toHaveTextContent(
            "Applied: 0 Rejected: 0 Offered: 0 Accepted: 0"
        );
    });

    it("updates the displayed totals when the provider supplies refreshed statistics", () => {
        pageMocks.applicationStats = {
            total: 4,
            applied: 1,
            rejected: 1,
            offered: 1,
            accepted: 1,
        };
        pageMocks.applicationStatsLoaded = true;
        const { rerender } = render(<StatsPage />);

        expect(screen.getByText("4")).toBeInTheDocument();

        pageMocks.applicationStats = {
            total: 6,
            applied: 4,
            rejected: 0,
            offered: 1,
            accepted: 1,
        };
        rerender(<StatsPage />);

        expect(screen.getByText("6")).toBeInTheDocument();
        expect(screen.getByText("4")).toBeInTheDocument();
        expect(screen.getByText("0")).toBeInTheDocument();
        expect(screen.getByTestId("pie-data")).toHaveTextContent(
            "Applied: 4 Rejected: 0 Offered: 1 Accepted: 1"
        );
    });

    it("redirects to login when there is no ID token", () => {
        pageMocks.idToken = null;
        render(<StatsPage />);

        expect(pageMocks.navigate).toHaveBeenCalledWith("/login");
        expect(pageMocks.loadApplicationStats).not.toHaveBeenCalled();
    });

    it("redirects to login when loading statistics returns 401", async () => {
        pageMocks.loadApplicationStats.mockRejectedValueOnce(createApiError("Unauthorized.", 401));
        render(<StatsPage />);

        await waitFor(() => {
            expect(pageMocks.navigate).toHaveBeenCalledWith("/login");
        });
    });

    it("shows the API error and retries loading statistics", async () => {
        const user = userEvent.setup();
        pageMocks.loadApplicationStats
            .mockRejectedValueOnce(createApiError("Unable to load statistics."))
            .mockResolvedValueOnce(undefined);
        render(<StatsPage />);

        expect(await screen.findByText("Unable to load statistics.")).toBeInTheDocument();
        expect(pageMocks.loadApplicationStats).toHaveBeenCalledOnce();

        await user.click(screen.getByRole("button", { name: "Try again" }));

        await waitFor(() => {
            expect(pageMocks.loadApplicationStats).toHaveBeenCalledTimes(2);
        });
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("shows a fallback error when the statistics request has no API response", async () => {
        pageMocks.loadApplicationStats.mockRejectedValueOnce(new Error("Network unavailable"));
        render(<StatsPage />);

        expect(await screen.findByText("Unable to load statistics. Please try again."))
            .toBeInTheDocument();
    });
});

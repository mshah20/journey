import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { ApplicationsProvider } from "../../context/ApplicationsProvider";
import { useApplications } from "../../context/useApplications";

vi.mock("axios", () => ({
    default: {
        get: vi.fn(),
    },
}));

vi.mock("../../context/useAuth", () => ({
    useAuth: () => ({ idToken: "test-id-token" }),
}));

const initialStats = {
    total: 4,
    applied: 2,
    rejected: 1,
    offered: 1,
    accepted: 0,
};

const updatedStats = {
    total: 5,
    applied: 2,
    rejected: 1,
    offered: 1,
    accepted: 1,
};

const ApplicationsProbe = () => {
    const {
        applicationStats,
        applicationStatsLoaded,
        loadApplicationStats,
        loadDashboardApps,
    } = useApplications();

    return (
        <>
            <button onClick={() => void loadApplicationStats()}>Load stats</button>
            <button onClick={() => void loadDashboardApps(true)}>Refresh applications</button>
            <output data-testid="stats-state">
                {applicationStatsLoaded ? JSON.stringify(applicationStats) : "not-loaded"}
            </output>
        </>
    );
};

const renderProvider = () => render(
    <ApplicationsProvider>
        <ApplicationsProbe />
    </ApplicationsProvider>
);

describe("ApplicationsProvider statistics", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(axios.get).mockReset();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("loads statistics with the auth token and avoids refetching loaded statistics", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get).mockResolvedValueOnce({ data: { stats: initialStats } } as never);
        renderProvider();

        await user.click(screen.getByRole("button", { name: "Load stats" }));

        await waitFor(() => {
            expect(screen.getByTestId("stats-state")).toHaveTextContent(JSON.stringify(initialStats));
        });
        expect(axios.get).toHaveBeenCalledWith(
            expect.stringMatching(/\/jobs\/stats$/),
            { headers: { Authorization: "Bearer test-id-token" } }
        );

        await user.click(screen.getByRole("button", { name: "Load stats" }));
        expect(axios.get).toHaveBeenCalledTimes(1);
    });

    it("invalidates cached statistics after a forced applications refresh", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get)
            .mockResolvedValueOnce({ data: { stats: initialStats } } as never)
            .mockResolvedValueOnce({
                data: { jobs: [], hasMore: false, nextCursor: null },
            } as never)
            .mockResolvedValueOnce({ data: { stats: updatedStats } } as never);
        renderProvider();

        await user.click(screen.getByRole("button", { name: "Load stats" }));
        await waitFor(() => {
            expect(screen.getByTestId("stats-state")).toHaveTextContent(JSON.stringify(initialStats));
        });

        await user.click(screen.getByRole("button", { name: "Refresh applications" }));
        await waitFor(() => {
            expect(screen.getByTestId("stats-state")).toHaveTextContent("not-loaded");
        });

        await user.click(screen.getByRole("button", { name: "Load stats" }));
        await waitFor(() => {
            expect(screen.getByTestId("stats-state")).toHaveTextContent(JSON.stringify(updatedStats));
        });
        expect(axios.get).toHaveBeenCalledTimes(3);
        expect(axios.get).toHaveBeenLastCalledWith(
            expect.stringMatching(/\/jobs\/stats$/),
            { headers: { Authorization: "Bearer test-id-token" } }
        );
    });
});

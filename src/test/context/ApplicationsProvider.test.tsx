import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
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

const createApplication = (id: string) => ({
    id,
    uid: "user-1",
    jobBoard: "linkedin",
    jobURL: `https://${id}.example.com/job`,
    title: `Job ${id}`,
    company: `Company ${id}`,
    companyURL: `https://${id}.example.com`,
    description: `Description for ${id}`,
    date: "2026-12-01",
    status: "applied" as const,
});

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

const DashboardApplicationsProbe = () => {
    const {
        dashboardApplications,
        dashboardApplicationsLoaded,
        hasMoreDashboardApplications,
        isLoadingMoreDashboardApplications,
        loadDashboardApps,
        loadMoreDashboardApps,
    } = useApplications();
    const [error, setError] = useState("");

    const run = (request: Promise<void>) => {
        setError("");
        void request.catch((requestError: unknown) => {
            setError(requestError instanceof Error ? requestError.message : "Unknown error");
        });
    };

    return (
        <>
            <button onClick={() => run(loadDashboardApps())}>Load applications</button>
            <button onClick={() => run(loadDashboardApps(true))}>Refresh applications</button>
            <button onClick={() => run(loadMoreDashboardApps())}>Load more</button>
            <output data-testid="dashboard-state">
                {JSON.stringify({
                    ids: dashboardApplications.map((application) => application.id),
                    loaded: dashboardApplicationsLoaded,
                    hasMore: hasMoreDashboardApplications,
                    loadingMore: isLoadingMoreDashboardApplications,
                })}
            </output>
            <output data-testid="dashboard-error">{error}</output>
        </>
    );
};

const renderProvider = () => render(
    <ApplicationsProvider>
        <ApplicationsProbe />
    </ApplicationsProvider>
);

const renderDashboardProvider = () => render(
    <ApplicationsProvider>
        <DashboardApplicationsProbe />
    </ApplicationsProvider>
);

const getDashboardState = () => JSON.parse(
    screen.getByTestId("dashboard-state").textContent ?? ""
) as {
    ids: string[];
    loaded: boolean;
    hasMore: boolean;
    loadingMore: boolean;
};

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

describe("ApplicationsProvider dashboard applications", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(axios.get).mockReset();
        vi.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("loads the first page with authentication and the expected page size, then caches it", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get).mockResolvedValueOnce({
            data: {
                jobs: [createApplication("job-1")],
                hasMore: true,
                nextCursor: "cursor-1",
            },
        } as never);
        renderDashboardProvider();

        await user.click(screen.getByRole("button", { name: "Load applications" }));

        await waitFor(() => {
            expect(getDashboardState()).toEqual({
                ids: ["job-1"],
                loaded: true,
                hasMore: true,
                loadingMore: false,
            });
        });
        expect(axios.get).toHaveBeenCalledWith(
            expect.stringMatching(/\/jobs$/),
            {
                headers: { Authorization: "Bearer test-id-token" },
                params: { limit: 20 },
            }
        );

        await user.click(screen.getByRole("button", { name: "Load applications" }));
        expect(axios.get).toHaveBeenCalledTimes(1);
    });

    it("allows retrying the initial load after the request fails", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get)
            .mockRejectedValueOnce(new Error("Network unavailable"))
            .mockResolvedValueOnce({
                data: {
                    jobs: [createApplication("job-1")],
                    hasMore: false,
                    nextCursor: null,
                },
            } as never);
        renderDashboardProvider();

        await user.click(screen.getByRole("button", { name: "Load applications" }));

        await waitFor(() => {
            expect(screen.getByTestId("dashboard-error")).toHaveTextContent("Network unavailable");
        });
        expect(getDashboardState()).toEqual({
            ids: [],
            loaded: false,
            hasMore: false,
            loadingMore: false,
        });

        await user.click(screen.getByRole("button", { name: "Load applications" }));

        await waitFor(() => {
            expect(getDashboardState()).toEqual({
                ids: ["job-1"],
                loaded: true,
                hasMore: false,
                loadingMore: false,
            });
        });
        expect(axios.get).toHaveBeenCalledTimes(2);
    });

    it("replaces the first page on forced refresh and ignores an older in-flight response", async () => {
        const user = userEvent.setup();
        let resolveInitialRequest: ((value: unknown) => void) | undefined;
        vi.mocked(axios.get)
            .mockReturnValueOnce(new Promise((resolve) => {
                resolveInitialRequest = resolve;
            }) as never)
            .mockResolvedValueOnce({
                data: {
                    jobs: [createApplication("fresh-job")],
                    hasMore: false,
                    nextCursor: null,
                },
            } as never);
        renderDashboardProvider();

        await user.click(screen.getByRole("button", { name: "Load applications" }));
        await user.click(screen.getByRole("button", { name: "Refresh applications" }));

        await waitFor(() => {
            expect(getDashboardState()).toEqual({
                ids: ["fresh-job"],
                loaded: true,
                hasMore: false,
                loadingMore: false,
            });
        });

        resolveInitialRequest?.({
            data: {
                jobs: [createApplication("stale-job")],
                hasMore: true,
                nextCursor: "stale-cursor",
            },
        });

        await waitFor(() => {
            expect(getDashboardState()).toEqual({
                ids: ["fresh-job"],
                loaded: true,
                hasMore: false,
                loadingMore: false,
            });
        });
        expect(axios.get).toHaveBeenCalledTimes(2);
    });

    it("does not start duplicate initial requests while one is in flight", async () => {
        const user = userEvent.setup();
        let resolveRequest: ((value: unknown) => void) | undefined;
        vi.mocked(axios.get).mockReturnValueOnce(new Promise((resolve) => {
            resolveRequest = resolve;
        }) as never);
        renderDashboardProvider();

        await user.click(screen.getByRole("button", { name: "Load applications" }));
        await user.click(screen.getByRole("button", { name: "Load applications" }));

        expect(axios.get).toHaveBeenCalledOnce();
        resolveRequest?.({
            data: {
                jobs: [createApplication("job-1")],
                hasMore: false,
                nextCursor: null,
            },
        });
        await waitFor(() => {
            expect(getDashboardState().ids).toEqual(["job-1"]);
        });
    });

    it("does not request another page when the response has no next cursor", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get).mockResolvedValueOnce({
            data: {
                jobs: [createApplication("job-1")],
                hasMore: true,
                nextCursor: null,
            },
        } as never);
        renderDashboardProvider();

        await user.click(screen.getByRole("button", { name: "Load more" }));
        expect(axios.get).not.toHaveBeenCalled();

        await user.click(screen.getByRole("button", { name: "Load applications" }));
        await waitFor(() => {
            expect(getDashboardState().loaded).toBe(true);
        });
        await user.click(screen.getByRole("button", { name: "Load more" }));

        expect(axios.get).toHaveBeenCalledTimes(1);
        expect(getDashboardState()).toEqual({
            ids: ["job-1"],
            loaded: true,
            hasMore: true,
            loadingMore: false,
        });
    });

    it("loads the next cursor page, deduplicates application IDs, and updates pagination state", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get)
            .mockResolvedValueOnce({
                data: {
                    jobs: [createApplication("job-1"), createApplication("job-2")],
                    hasMore: true,
                    nextCursor: "cursor-2",
                },
            } as never)
            .mockResolvedValueOnce({
                data: {
                    jobs: [
                        createApplication("job-2"),
                        createApplication("job-3"),
                        createApplication("job-3"),
                    ],
                    hasMore: false,
                    nextCursor: null,
                },
            } as never);
        renderDashboardProvider();

        await user.click(screen.getByRole("button", { name: "Load applications" }));
        await waitFor(() => {
            expect(getDashboardState().ids).toEqual(["job-1", "job-2"]);
        });

        await user.click(screen.getByRole("button", { name: "Load more" }));

        await waitFor(() => {
            expect(getDashboardState()).toEqual({
                ids: ["job-1", "job-2", "job-3"],
                loaded: true,
                hasMore: false,
                loadingMore: false,
            });
        });
        await user.click(screen.getByRole("button", { name: "Load more" }));
        expect(axios.get).toHaveBeenCalledTimes(2);
        expect(axios.get).toHaveBeenLastCalledWith(
            expect.stringMatching(/\/jobs$/),
            {
                headers: { Authorization: "Bearer test-id-token" },
                params: { limit: 20, cursor: "cursor-2" },
            }
        );
    });

    it("prevents concurrent requests for the same next page", async () => {
        const user = userEvent.setup();
        let resolveMoreRequest: ((value: unknown) => void) | undefined;
        vi.mocked(axios.get)
            .mockResolvedValueOnce({
                data: {
                    jobs: [createApplication("job-1")],
                    hasMore: true,
                    nextCursor: "cursor-1",
                },
            } as never)
            .mockReturnValueOnce(new Promise((resolve) => {
                resolveMoreRequest = resolve;
            }) as never);
        renderDashboardProvider();

        await user.click(screen.getByRole("button", { name: "Load applications" }));
        await waitFor(() => {
            expect(getDashboardState().hasMore).toBe(true);
        });

        await user.click(screen.getByRole("button", { name: "Load more" }));
        await user.click(screen.getByRole("button", { name: "Load more" }));

        expect(axios.get).toHaveBeenCalledTimes(2);
        expect(getDashboardState().loadingMore).toBe(true);

        resolveMoreRequest?.({
            data: {
                jobs: [createApplication("job-2")],
                hasMore: false,
                nextCursor: null,
            },
        });
        await waitFor(() => {
            expect(getDashboardState()).toEqual({
                ids: ["job-1", "job-2"],
                loaded: true,
                hasMore: false,
                loadingMore: false,
            });
        });
    });

    it("clears the loading state and allows retrying after a next-page request fails", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get)
            .mockResolvedValueOnce({
                data: {
                    jobs: [createApplication("job-1")],
                    hasMore: true,
                    nextCursor: "cursor-1",
                },
            } as never)
            .mockRejectedValueOnce(new Error("Next page unavailable"))
            .mockResolvedValueOnce({
                data: {
                    jobs: [createApplication("job-2")],
                    hasMore: false,
                    nextCursor: null,
                },
            } as never);
        renderDashboardProvider();

        await user.click(screen.getByRole("button", { name: "Load applications" }));
        await waitFor(() => {
            expect(getDashboardState().hasMore).toBe(true);
        });

        await user.click(screen.getByRole("button", { name: "Load more" }));
        await waitFor(() => {
            expect(screen.getByTestId("dashboard-error")).toHaveTextContent("Next page unavailable");
        });
        expect(getDashboardState().loadingMore).toBe(false);

        await user.click(screen.getByRole("button", { name: "Load more" }));
        await waitFor(() => {
            expect(getDashboardState()).toEqual({
                ids: ["job-1", "job-2"],
                loaded: true,
                hasMore: false,
                loadingMore: false,
            });
        });
        expect(axios.get).toHaveBeenCalledTimes(3);
    });

    it("ignores a next-page response after a forced refresh supersedes it", async () => {
        const user = userEvent.setup();
        let resolveMoreRequest: ((value: unknown) => void) | undefined;
        let resolveRefreshRequest: ((value: unknown) => void) | undefined;
        vi.mocked(axios.get)
            .mockResolvedValueOnce({
                data: {
                    jobs: [createApplication("old-job")],
                    hasMore: true,
                    nextCursor: "old-cursor",
                },
            } as never)
            .mockReturnValueOnce(new Promise((resolve) => {
                resolveMoreRequest = resolve;
            }) as never)
            .mockReturnValueOnce(new Promise((resolve) => {
                resolveRefreshRequest = resolve;
            }) as never);
        renderDashboardProvider();

        await user.click(screen.getByRole("button", { name: "Load applications" }));
        await waitFor(() => {
            expect(getDashboardState().hasMore).toBe(true);
        });
        await user.click(screen.getByRole("button", { name: "Load more" }));

        await user.click(screen.getByRole("button", { name: "Refresh applications" }));
        await user.click(screen.getByRole("button", { name: "Load more" }));
        expect(axios.get).toHaveBeenCalledTimes(3);

        resolveRefreshRequest?.({
            data: {
                jobs: [createApplication("fresh-job")],
                hasMore: true,
                nextCursor: "fresh-cursor",
            },
        });
        await waitFor(() => {
            expect(getDashboardState()).toEqual({
                ids: ["fresh-job"],
                loaded: true,
                hasMore: true,
                loadingMore: false,
            });
        });

        resolveMoreRequest?.({
            data: {
                jobs: [createApplication("stale-job")],
                hasMore: false,
                nextCursor: null,
            },
        });
        await waitFor(() => {
            expect(getDashboardState()).toEqual({
                ids: ["fresh-job"],
                loaded: true,
                hasMore: true,
                loadingMore: false,
            });
        });
    });
});

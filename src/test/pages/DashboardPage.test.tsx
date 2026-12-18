import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DashboardPage from "../../pages/DashboardPage";

const pageMocks = vi.hoisted(() => ({
    applications: [] as Array<{
        id: string;
        jobBoard: string;
        jobURL: string;
        title: string;
        company: string;
        companyURL: string;
        description: string;
        date: string;
        status: "applied" | "rejected" | "offered" | "accepted";
    }>,
    applicationsLoaded: false,
    hasMore: false,
    isLoadingMore: false,
    loadDashboardApps: vi.fn(),
    loadMoreDashboardApps: vi.fn(),
    navigate: vi.fn(),
    intersectionCallback: undefined as IntersectionObserverCallback | undefined,
    observe: vi.fn(),
    disconnect: vi.fn(),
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

vi.mock("../../context/useApplications", () => ({
    useApplications: () => ({
        dashboardApplications: pageMocks.applications,
        dashboardApplicationsLoaded: pageMocks.applicationsLoaded,
        hasMoreDashboardApplications: pageMocks.hasMore,
        isLoadingMoreDashboardApplications: pageMocks.isLoadingMore,
        loadDashboardApps: pageMocks.loadDashboardApps,
        loadMoreDashboardApps: pageMocks.loadMoreDashboardApps,
    }),
}));

vi.mock("../../components/NavBar", () => ({
    default: () => null,
}));

vi.mock("../../components/Dashboard/JobCard", () => ({
    default: ({
        title,
        company,
        setCardIsOpen,
    }: {
        title: string;
        company: string;
        setCardIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
    }) => (
        <button data-testid="job-card" onClick={() => setCardIsOpen(true)}>
            {title} - {company}
        </button>
    ),
}));

vi.mock("../../components/Dashboard/NewJobModal", () => ({
    default: ({
        isOpen,
        setIsOpen,
    }: {
        isOpen: boolean;
        setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
    }) => isOpen ? (
        <div role="dialog" aria-label="New application">
            <button onClick={() => setIsOpen(false)}>Close new application</button>
        </div>
    ) : null,
}));

const createApplication = (id: string, title: string, company: string) => ({
    id,
    uid: "user-1",
    jobBoard: "linkedin",
    jobURL: `https://${id}.example.com/job`,
    title,
    company,
    companyURL: `https://${id}.example.com`,
    description: `Description for ${id}`,
    date: "2026-12-01",
    status: "applied" as const,
});

describe("DashboardPage", () => {
    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem("idToken", "test-id-token");
        pageMocks.applications = [];
        pageMocks.applicationsLoaded = false;
        pageMocks.hasMore = false;
        pageMocks.isLoadingMore = false;
        pageMocks.intersectionCallback = undefined;
        vi.clearAllMocks();
        pageMocks.loadDashboardApps.mockReset().mockResolvedValue(undefined);
        pageMocks.loadMoreDashboardApps.mockReset().mockResolvedValue(undefined);

        vi.stubGlobal("IntersectionObserver", class {
            constructor(callback: IntersectionObserverCallback) {
                pageMocks.intersectionCallback = callback;
            }

            observe = pageMocks.observe;
            disconnect = pageMocks.disconnect;
        });
    });

    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
        localStorage.clear();
    });

    it("redirects to login when there is no ID token", () => {
        localStorage.removeItem("idToken");

        render(<DashboardPage />);

        expect(pageMocks.navigate).toHaveBeenCalledWith("/login");
        expect(pageMocks.loadDashboardApps).not.toHaveBeenCalled();
    });

    it("loads applications and shows a loading indicator before the first result", () => {
        const { container } = render(<DashboardPage />);

        expect(pageMocks.loadDashboardApps).toHaveBeenCalledOnce();
        expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "My Applications" })).not.toBeInTheDocument();
    });

    it("shows an empty state and opens the new-application modal when there are no applications", async () => {
        const user = userEvent.setup();
        pageMocks.applicationsLoaded = true;
        render(<DashboardPage />);

        expect(screen.getByText("You don't have any applications. Add an application now to get started!"))
            .toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Job" }));

        expect(screen.getByRole("dialog", { name: "New application" })).toBeInTheDocument();
    });

    it("renders each application and opens the new-application modal", async () => {
        const user = userEvent.setup();
        pageMocks.applicationsLoaded = true;
        pageMocks.applications = [
            createApplication("job-1", "Engineer", "Example One"),
            createApplication("job-2", "Designer", "Example Two"),
        ];
        render(<DashboardPage />);

        expect(screen.getByRole("heading", { name: "My Applications" })).toBeInTheDocument();
        expect(screen.getByText("Engineer - Example One")).toBeInTheDocument();
        expect(screen.getByText("Designer - Example Two")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Job" }));
        expect(screen.getByRole("dialog", { name: "New application" })).toBeInTheDocument();
    });

    it("redirects to login when the initial application load returns 401", async () => {
        pageMocks.loadDashboardApps.mockRejectedValueOnce(createApiError("Unauthorized.", 401));

        render(<DashboardPage />);

        await waitFor(() => expect(pageMocks.navigate).toHaveBeenCalledWith("/login"));
    });

    it("shows an initial load error and retries with a forced refresh", async () => {
        const user = userEvent.setup();
        pageMocks.loadDashboardApps
            .mockRejectedValueOnce(createApiError("Unable to load applications."))
            .mockResolvedValueOnce(undefined);
        render(<DashboardPage />);

        expect(await screen.findByRole("alert")).toHaveTextContent("Unable to load applications.");
        await user.click(screen.getByRole("button", { name: "Try again" }));

        await waitFor(() => expect(pageMocks.loadDashboardApps).toHaveBeenNthCalledWith(2, true));
    });

    it("shows a fallback error when the initial load fails without an API message", async () => {
        pageMocks.loadDashboardApps.mockRejectedValueOnce(new Error("Network unavailable"));

        render(<DashboardPage />);

        expect(await screen.findByText("Unable to load applications. Please try again."))
            .toBeInTheDocument();
    });

    it("observes the load-more sentinel and fetches another page when it becomes visible", async () => {
        pageMocks.applicationsLoaded = true;
        pageMocks.hasMore = true;
        render(<DashboardPage />);

        expect(pageMocks.observe).toHaveBeenCalledOnce();
        expect(pageMocks.intersectionCallback).toBeDefined();

        await act(async () => {
            pageMocks.intersectionCallback?.(
                [{ isIntersecting: true } as IntersectionObserverEntry],
                {} as IntersectionObserver
            );
        });

        expect(pageMocks.loadMoreDashboardApps).toHaveBeenCalledOnce();
    });

    it("shows load-more progress and retries after a page request fails", async () => {
        const user = userEvent.setup();
        pageMocks.applicationsLoaded = true;
        pageMocks.hasMore = true;
        pageMocks.isLoadingMore = true;
        pageMocks.loadMoreDashboardApps
            .mockRejectedValueOnce(createApiError("Unable to load more applications."))
            .mockResolvedValueOnce(undefined);
        render(<DashboardPage />);

        expect(screen.getByRole("status")).toHaveTextContent("Loading more applications...");

        await act(async () => {
            pageMocks.intersectionCallback?.(
                [{ isIntersecting: true } as IntersectionObserverEntry],
                {} as IntersectionObserver
            );
        });
        expect(await screen.findByRole("alert")).toHaveTextContent("Unable to load more applications.");

        await user.click(screen.getByRole("button", { name: "Try again" }));
        await waitFor(() => expect(pageMocks.loadMoreDashboardApps).toHaveBeenCalledTimes(2));
    });

    it("redirects to login when loading another page returns 401", async () => {
        pageMocks.applicationsLoaded = true;
        pageMocks.hasMore = true;
        pageMocks.loadMoreDashboardApps.mockRejectedValueOnce(createApiError("Unauthorized.", 401));
        render(<DashboardPage />);

        await act(async () => {
            pageMocks.intersectionCallback?.(
                [{ isIntersecting: true } as IntersectionObserverEntry],
                {} as IntersectionObserver
            );
        });

        expect(pageMocks.navigate).toHaveBeenCalledWith("/login");
    });

    it("disconnects the load-more observer when the page unmounts", () => {
        pageMocks.applicationsLoaded = true;
        pageMocks.hasMore = true;
        const { unmount } = render(<DashboardPage />);

        unmount();

        expect(pageMocks.disconnect).toHaveBeenCalledOnce();
    });
});

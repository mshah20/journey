import type { Dispatch, SetStateAction } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import JobModal from "../../../components/Dashboard/JobModal";

const modalMocks = vi.hoisted(() => ({
    idToken: "test-id-token",
    loadDashboardApps: vi.fn(),
}));

vi.mock("axios", () => ({
    default: {
        put: vi.fn(),
        delete: vi.fn(),
        isAxiosError: (error: unknown) =>
            typeof error === "object" &&
            error !== null &&
            "isAxiosError" in error &&
            error.isAxiosError === true,
    },
}));

vi.mock("../../../context/useAuth", () => ({
    useAuth: () => ({ idToken: modalMocks.idToken }),
}));

vi.mock("../../../context/useApplications", () => ({
    useApplications: () => ({ loadDashboardApps: modalMocks.loadDashboardApps }),
}));

const createApiError = (message: string) => Object.assign(new Error(message), {
    isAxiosError: true,
    response: { status: 500, data: { message } },
});

const createProps = () => ({
    isOpen: true,
    setIsOpen: vi.fn<Dispatch<SetStateAction<boolean>>>(),
    id: "job-1",
    jobBoard: "linkedin",
    jobUrl: "https://example.com/job",
    jobTitle: "Software Engineer",
    jobCompany: "Example Company",
    jobCompanyURL: "https://example.com",
    jobDesc: "<p>Build useful software.</p>",
    jobDate: "2026-12-01",
    jobStatus: "applied",
    setCardIsOpen: vi.fn<Dispatch<SetStateAction<boolean>>>(),
});

describe("JobModal", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        modalMocks.loadDashboardApps.mockReset().mockResolvedValue(undefined);
        vi.mocked(axios.put).mockReset().mockResolvedValue({ data: {} } as never);
        vi.mocked(axios.delete).mockReset().mockResolvedValue({ data: {} } as never);
        vi.spyOn(console, "log").mockImplementation(() => undefined);
        vi.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("renders nothing while closed and displays the selected application while open", () => {
        const props = createProps();
        const { rerender } = render(<JobModal {...props} isOpen={false} />);

        expect(screen.queryByRole("heading", { name: "Job Board" })).not.toBeInTheDocument();

        rerender(<JobModal {...props} />);

        expect(screen.getByLabelText("Job Board:")).toHaveValue("linkedin");
        expect(screen.getByLabelText("URL:")).toHaveValue("https://example.com/job");
        expect(screen.getByLabelText("Title *")).toHaveValue("Software Engineer");
        expect(screen.getByLabelText("Company *")).toHaveValue("Example Company");
        expect(screen.getByLabelText("Date Applied *")).toHaveValue("2026-12-01");
        expect(screen.getByText("Build useful software.")).toBeInTheDocument();
    });

    it("updates the application, refreshes the list, and closes both modal states", async () => {
        const user = userEvent.setup();
        const props = createProps();
        render(<JobModal {...props} />);

        await user.selectOptions(screen.getByLabelText("Job Board:"), "other");
        await user.clear(screen.getByLabelText("URL:"));
        await user.type(screen.getByLabelText("URL:"), "https://jobs.example.com/role");
        await user.clear(screen.getByLabelText("Title *"));
        await user.type(screen.getByLabelText("Title *"), "Product Engineer");
        await user.clear(screen.getByLabelText("Company *"));
        await user.type(screen.getByLabelText("Company *"), "New Company");
        await user.clear(screen.getByLabelText("Company URL"));
        await user.type(screen.getByLabelText("Company URL"), "https://new.example.com");
        await user.clear(screen.getByLabelText("Description"));
        await user.type(screen.getByLabelText("Description"), "Updated role details");
        fireEvent.change(screen.getByLabelText("Date Applied *"), {
            target: { value: "2026-12-15" },
        });
        await user.click(screen.getByRole("button", { name: "Offered" }));
        await user.click(screen.getByRole("button", { name: "Update" }));

        await waitFor(() => {
            expect(axios.put).toHaveBeenCalledWith(
                expect.stringMatching(/\/jobs\/job-1$/),
                {
                    jobBoard: "other",
                    jobUrl: "https://jobs.example.com/role",
                    title: "Product Engineer",
                    company: "New Company",
                    companyURL: "https://new.example.com",
                    description: "Updated role details",
                    date: "2026-12-15",
                    status: "offered",
                },
                { headers: { Authorization: "Bearer test-id-token" } }
            );
            expect(modalMocks.loadDashboardApps).toHaveBeenCalledWith(true);
            expect(props.setIsOpen).toHaveBeenCalledWith(false);
            expect(props.setCardIsOpen).toHaveBeenCalledWith(false);
        });
    });

    it("retains edits and shows the API message when updating fails", async () => {
        const user = userEvent.setup();
        const props = createProps();
        vi.mocked(axios.put).mockRejectedValueOnce(createApiError("Unable to update this application."));
        render(<JobModal {...props} />);
        await user.clear(screen.getByLabelText("Title *"));
        await user.type(screen.getByLabelText("Title *"), "Edited title");

        await user.click(screen.getByRole("button", { name: "Update" }));

        expect(await screen.findByText("Unable to update this application.")).toBeInTheDocument();
        expect(screen.getByLabelText("Title *")).toHaveValue("Edited title");
        expect(modalMocks.loadDashboardApps).not.toHaveBeenCalled();
        expect(props.setIsOpen).not.toHaveBeenCalled();
    });

    it("deletes an application and refreshes the list", async () => {
        const user = userEvent.setup();
        const props = createProps();
        render(<JobModal {...props} />);

        await user.click(screen.getByRole("button", { name: "Delete" }));

        await waitFor(() => {
            expect(axios.delete).toHaveBeenCalledWith(
                expect.stringMatching(/\/jobs\/job-1$/),
                { headers: { Authorization: "Bearer test-id-token" } }
            );
            expect(modalMocks.loadDashboardApps).toHaveBeenCalledWith(true);
            expect(props.setIsOpen).toHaveBeenCalledWith(false);
            expect(props.setCardIsOpen).toHaveBeenCalledWith(false);
        });
    });

    it("shows a fallback message when deleting fails without an API response", async () => {
        const user = userEvent.setup();
        const props = createProps();
        vi.mocked(axios.delete).mockRejectedValueOnce(new Error("Network unavailable"));
        render(<JobModal {...props} />);

        await user.click(screen.getByRole("button", { name: "Delete" }));

        expect(await screen.findByText("Unable to delete application. Please try again."))
            .toBeInTheDocument();
        expect(modalMocks.loadDashboardApps).not.toHaveBeenCalled();
        expect(props.setIsOpen).not.toHaveBeenCalled();
    });

    it("closes on Escape or a backdrop click, but not on an inner click", async () => {
        const user = userEvent.setup();
        const props = createProps();
        const { container } = render(<JobModal {...props} />);

        await user.click(screen.getByRole("heading", { name: "Job Board" }));
        expect(props.setIsOpen).not.toHaveBeenCalled();

        fireEvent.keyDown(window, { key: "Escape" });
        expect(props.setIsOpen).toHaveBeenCalledWith(false);
        expect(props.setCardIsOpen).toHaveBeenCalledWith(false);

        props.setIsOpen.mockClear();
        fireEvent.click(container.firstChild as Element);
        expect(props.setIsOpen).toHaveBeenCalledWith(false);
        expect(props.setCardIsOpen).toHaveBeenCalledWith(false);
    });
});

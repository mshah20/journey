import type { Dispatch, SetStateAction } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import NewJobModal from "../../../components/Dashboard/NewJobModal";

const modalMocks = vi.hoisted(() => ({
    idToken: "test-id-token",
    loadDashboardApps: vi.fn(),
}));

vi.mock("axios", () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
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
});

describe("NewJobModal", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        modalMocks.loadDashboardApps.mockReset().mockResolvedValue(undefined);
        vi.mocked(axios.get).mockReset();
        vi.mocked(axios.post).mockReset().mockResolvedValue({ data: {} } as never);
        vi.spyOn(console, "log").mockImplementation(() => undefined);
        vi.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("renders nothing while closed and initializes new-job defaults when opened", () => {
        const props = createProps();
        const { rerender } = render(<NewJobModal {...props} isOpen={false} />);

        expect(screen.queryByRole("heading", { name: "Import a Job" })).not.toBeInTheDocument();

        rerender(<NewJobModal {...props} />);

        expect(screen.getByLabelText("Job Board")).toHaveValue("linkedin");
        expect(screen.getByLabelText("URL")).toHaveValue("");
        expect(screen.getByLabelText("Title *")).toHaveValue("");
        expect(screen.getByLabelText("Company *")).toHaveValue("");
        expect(screen.getByLabelText("Date Applied *")).toHaveValue(
            new Date().toISOString().split("T")[0]
        );
        expect(screen.getByRole("button", { name: "Applied" })).toBeInTheDocument();
    });

    it("does not submit when required title or company fields are missing", async () => {
        const user = userEvent.setup();
        render(<NewJobModal {...createProps()} />);

        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(axios.post).not.toHaveBeenCalled();
        expect(modalMocks.loadDashboardApps).not.toHaveBeenCalled();
    });

    it("imports job details and sanitizes imported description HTML", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get).mockResolvedValueOnce({
            data: {
                jobURL: "https://jobs.example.com/123",
                jobTitle: "Imported Engineer",
                companyName: "Example Company",
                companyURL: "https://example.com",
                description: "<p>Build features</p><script>alert('unsafe')</script>",
            },
        } as never);
        render(<NewJobModal {...createProps()} />);

        await user.type(screen.getByLabelText("URL"), "https://jobs.example.com/123");
        await user.click(screen.getByRole("button", { name: "Import" }));

        await waitFor(() => {
            expect(axios.get).toHaveBeenCalledWith(
                expect.stringContaining("/import?url=https://jobs.example.com/123")
            );
        });
        expect(screen.getByLabelText("Title *")).toHaveValue("Imported Engineer");
        expect(screen.getByLabelText("Company *")).toHaveValue("Example Company");
        expect(screen.getByLabelText("Company URL")).toHaveValue("https://example.com");
        expect(screen.getByLabelText("Description")).toHaveValue("<p>Build features</p>");
        expect(screen.getByText("Build features")).toBeInTheDocument();
        expect(screen.queryByText("unsafe")).not.toBeInTheDocument();
    });

    it("disables importing while the request is pending", async () => {
        const user = userEvent.setup();
        let resolveImport!: (value: { data: {
            jobURL: string;
            jobTitle: string;
            companyName: string;
            companyURL: string;
            description: string;
        } }) => void;
        const pendingImport = new Promise<{ data: {
            jobURL: string;
            jobTitle: string;
            companyName: string;
            companyURL: string;
            description: string;
        } }>((resolve) => {
            resolveImport = resolve;
        });
        vi.mocked(axios.get).mockReturnValue(pendingImport as never);
        render(<NewJobModal {...createProps()} />);

        await user.click(screen.getByRole("button", { name: "Import" }));

        expect(screen.getByRole("button", { name: "Import" })).toBeDisabled();

        await act(async () => {
            resolveImport({
                data: {
                    jobURL: "https://jobs.example.com/123",
                    jobTitle: "Imported Engineer",
                    companyName: "Example Company",
                    companyURL: "https://example.com",
                    description: "Description",
                },
            });
            await pendingImport;
        });

        expect(screen.getByRole("button", { name: "Import" })).toBeEnabled();
        expect(screen.getByLabelText("Title *")).toHaveValue("Imported Engineer");
    });

    it("shows the API error when importing fails and keeps the entered URL", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get).mockRejectedValueOnce(createApiError("The job could not be imported."));
        render(<NewJobModal {...createProps()} />);
        await user.type(screen.getByLabelText("URL"), "https://jobs.example.com/123");

        await user.click(screen.getByRole("button", { name: "Import" }));

        expect(await screen.findByText("The job could not be imported.")).toBeInTheDocument();
        expect(screen.getByLabelText("URL")).toHaveValue("https://jobs.example.com/123");
    });

    it("saves a valid application with the auth token, refreshes the list, and closes", async () => {
        const user = userEvent.setup();
        const props = createProps();
        render(<NewJobModal {...props} />);

        await user.selectOptions(screen.getByLabelText("Job Board"), "other");
        await user.type(screen.getByLabelText("URL"), "https://jobs.example.com/123");
        await user.type(screen.getByLabelText("Title *"), "Software Engineer");
        await user.type(screen.getByLabelText("Company *"), "Example Company");
        await user.type(screen.getByLabelText("Company URL"), "https://example.com");
        await user.type(screen.getByLabelText("Description"), "A role description");
        fireEvent.change(screen.getByLabelText("Date Applied *"), {
            target: { value: "2026-12-15" },
        });
        await user.click(screen.getByRole("button", { name: "Offered" }));
        await user.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledWith(
                expect.stringMatching(/\/jobs$/),
                {
                    jobBoard: "other",
                    jobURL: "https://jobs.example.com/123",
                    title: "Software Engineer",
                    company: "Example Company",
                    companyURL: "https://example.com",
                    description: "A role description",
                    date: "2026-12-15",
                    status: "offered",
                },
                { headers: { Authorization: "Bearer test-id-token" } }
            );
            expect(modalMocks.loadDashboardApps).toHaveBeenCalledWith(true);
            expect(props.setIsOpen).toHaveBeenCalledWith(false);
        });
    });

    it("retains the form and shows the API error when saving fails", async () => {
        const user = userEvent.setup();
        const props = createProps();
        vi.mocked(axios.post).mockRejectedValueOnce(createApiError("Unable to save this application."));
        render(<NewJobModal {...props} />);
        await user.type(screen.getByLabelText("Title *"), "Software Engineer");
        await user.type(screen.getByLabelText("Company *"), "Example Company");

        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByText("Unable to save this application.")).toBeInTheDocument();
        expect(screen.getByLabelText("Title *")).toHaveValue("Software Engineer");
        expect(screen.getByLabelText("Company *")).toHaveValue("Example Company");
        expect(modalMocks.loadDashboardApps).not.toHaveBeenCalled();
        expect(props.setIsOpen).not.toHaveBeenCalled();
    });

    it("resets form values after cancel and closes on Escape", async () => {
        const user = userEvent.setup();
        const props = createProps();
        const { rerender } = render(<NewJobModal {...props} />);
        await user.type(screen.getByLabelText("Title *"), "Temporary title");
        await user.click(screen.getByRole("button", { name: "Cancel" }));

        expect(props.setIsOpen).toHaveBeenCalledWith(false);
        rerender(<NewJobModal {...props} isOpen={false} />);
        rerender(<NewJobModal {...props} isOpen />);
        expect(screen.getByLabelText("Title *")).toHaveValue("");

        fireEvent.keyDown(window, { key: "Escape" });
        expect(props.setIsOpen).toHaveBeenCalledWith(false);
    });
});

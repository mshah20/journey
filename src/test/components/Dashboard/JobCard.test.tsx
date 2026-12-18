import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import JobCard from "../../../components/Dashboard/JobCard";
import type { ApplicationStatus } from "../../../types/DashboardPage";

vi.mock("../../../components/Dashboard/JobModal", () => ({
    default: ({
        isOpen,
        jobTitle,
    }: {
        isOpen: boolean;
        jobTitle: string;
    }) => isOpen ? <div role="dialog">{jobTitle} details</div> : null,
}));

const statusCases: Array<[ApplicationStatus, string]> = [
    ["applied", "bg-amber-300"],
    ["rejected", "bg-gray-400"],
    ["offered", "bg-blue-400"],
    ["accepted", "bg-green-400"],
];

const createProps = (status: ApplicationStatus = "applied") => ({
    id: "job-1",
    board: "linkedin",
    url: "https://example.com/job",
    title: "Software Engineer",
    company: "Example Company",
    companyURL: "https://example.com",
    desc: "<p>Job description</p>",
    date: new Date().toISOString(),
    status,
    setCardIsOpen: vi.fn(),
});

describe("JobCard", () => {
    afterEach(() => {
        cleanup();
    });

    it.each(statusCases)("renders the %s status with its matching indicator", (status, color) => {
        const { container } = render(<JobCard {...createProps(status)} />);
        const statusIndicator = container.querySelector(`[title="${status[0].toUpperCase()}${status.slice(1)}"]`);

        expect(statusIndicator).toHaveClass(color);
    });

    it("shows the LinkedIn logo and a relative date for recent applications", () => {
        const props = createProps();
        props.date = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
        render(<JobCard {...props} />);

        expect(screen.getByRole("img", { name: "LinkedIn logo" })).toBeInTheDocument();
        expect(screen.getByTitle(props.date)).toHaveTextContent("3d");
    });

    it("shows a generic board label for non-LinkedIn applications", () => {
        render(<JobCard {...createProps()} board="other" />);

        expect(screen.getByText("Other")).toBeInTheDocument();
        expect(screen.queryByRole("img", { name: "LinkedIn logo" })).not.toBeInTheDocument();
    });

    it("opens the job details and marks the card as open when selected", async () => {
        const user = userEvent.setup();
        const props = createProps();
        render(<JobCard {...props} />);

        await user.click(screen.getByTitle(props.title));

        expect(screen.getByRole("dialog")).toHaveTextContent("Software Engineer details");
        expect(props.setCardIsOpen).toHaveBeenCalledWith(true);
    });
});

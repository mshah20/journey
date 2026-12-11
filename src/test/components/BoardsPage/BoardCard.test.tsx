import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import BoardCard from "../../../components/BoardsPage/BoardCard";
import { AuthProvider } from "../../../context/AuthProvider";
import { BoardsProvider } from "../../../context/BoardsProvider";

vi.mock("axios", () => ({
    default: {
        get: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
        isAxiosError: (error: unknown) =>
            typeof error === "object" &&
            error !== null &&
            "isAxiosError" in error &&
            error.isAxiosError === true,
    },
}));

const createApiError = (message: string) => Object.assign(new Error(message), {
    isAxiosError: true,
    response: { data: { message } },
});

const boardProps = {
    id: "board-123",
    boardCompany: "Example Company",
    boardUrl: "https://example.com/careers",
    isFavorite: false,
};

const renderBoardCard = (props: Partial<typeof boardProps> = {}) => render(
    <AuthProvider>
        <BoardsProvider>
            <BoardCard {...boardProps} {...props} />
        </BoardsProvider>
    </AuthProvider>
);

describe("BoardCard", () => {
    beforeEach(() => {
        localStorage.setItem("idToken", "test-id-token");
        vi.clearAllMocks();
        vi.spyOn(console, "log").mockImplementation(() => undefined);
        vi.spyOn(console, "error").mockImplementation(() => undefined);
        vi.mocked(axios.get).mockResolvedValue({ data: { boards: [] } } as never);
        vi.mocked(axios.put).mockResolvedValue({ data: {} } as never);
        vi.mocked(axios.delete).mockResolvedValue({ data: {} } as never);
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
        vi.restoreAllMocks();
    });

    it("renders the company link and its URL", () => {
        renderBoardCard();

        expect(screen.getByRole("link", { name: "Example Company" })).toHaveAttribute(
            "href",
            boardProps.boardUrl
        );
        expect(screen.getByRole("link", { name: "Example Company" })).toHaveAttribute("target", "_blank");
    });

    it("syncs form values and preserves favorite status when the board props change", async () => {
        const user = userEvent.setup();
        const { rerender } = renderBoardCard();

        rerender(
            <AuthProvider>
                <BoardsProvider>
                    <BoardCard
                        {...boardProps}
                        boardCompany="New Company"
                        boardUrl="https://new.example.com"
                        isFavorite
                    />
                </BoardsProvider>
            </AuthProvider>
        );

        expect(screen.getByLabelText("Company *")).toHaveValue("New Company");
        expect(screen.getByLabelText("URL *")).toHaveValue("https://new.example.com");

        await user.click(screen.getByRole("button", { name: "Update" }));

        expect(axios.put).toHaveBeenCalledWith(
            expect.stringContaining("/boards/board-123"),
            {
                company: "New Company",
                url: "https://new.example.com",
                isFavorite: true,
            },
            { headers: { Authorization: "Bearer test-id-token" } }
        );
    });

    it("opens and closes the board details panel", () => {
        const { container } = renderBoardCard();
        const detailsPanel = container.querySelector(".overflow-hidden");
        const disclosureIcon = container.querySelector<SVGElement>("svg.h-6");

        expect(detailsPanel).toHaveClass("max-h-0");
        expect(disclosureIcon).not.toBeNull();

        fireEvent.click(disclosureIcon!);
        expect(detailsPanel).toHaveClass("max-h-62");

        fireEvent.click(container.querySelector("svg.h-6")!);
        expect(detailsPanel).toHaveClass("max-h-0");
    });

    it("updates the board details and reloads the board list", async () => {
        const user = userEvent.setup();
        renderBoardCard();

        await user.clear(screen.getByLabelText("Company *"));
        await user.type(screen.getByLabelText("Company *"), "Updated Company");
        await user.clear(screen.getByLabelText("URL *"));
        await user.type(screen.getByLabelText("URL *"), "https://updated.example.com");
        await user.click(screen.getByRole("button", { name: "Update" }));

        expect(axios.put).toHaveBeenCalledWith(
            expect.stringContaining("/boards/board-123"),
            {
                company: "Updated Company",
                url: "https://updated.example.com",
                isFavorite: false,
            },
            { headers: { Authorization: "Bearer test-id-token" } }
        );
        expect(axios.get).toHaveBeenCalledWith(
            expect.stringContaining("/boards"),
            { headers: { Authorization: "Bearer test-id-token" } }
        );
    });

    it("deletes the board and reloads the board list", async () => {
        const user = userEvent.setup();
        renderBoardCard();

        await user.click(screen.getByRole("button", { name: "Delete" }));

        expect(axios.delete).toHaveBeenCalledWith(
            expect.stringContaining("/boards/board-123"),
            { headers: { Authorization: "Bearer test-id-token" } }
        );
        expect(axios.get).toHaveBeenCalledWith(
            expect.stringContaining("/boards"),
            { headers: { Authorization: "Bearer test-id-token" } }
        );
    });

    it("shows the server error when an update fails", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.put).mockRejectedValue(createApiError("Unable to update board."));
        renderBoardCard();

        await user.click(screen.getByRole("button", { name: "Update" }));

        expect(await screen.findByText("Unable to update board.")).toBeInTheDocument();
        expect(axios.get).not.toHaveBeenCalled();
    });

    it("shows a fallback error when an update fails without an API response", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.put).mockRejectedValue(new Error("Network unavailable"));
        renderBoardCard();

        await user.click(screen.getByRole("button", { name: "Update" }));

        expect(await screen.findByText("Unable to update board. Please try again."))
            .toBeInTheDocument();
        expect(axios.get).not.toHaveBeenCalled();
    });

    it("shows the server error when deleting a board fails", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.delete).mockRejectedValue(createApiError("Unable to delete board."));
        renderBoardCard();

        await user.click(screen.getByRole("button", { name: "Delete" }));

        expect(await screen.findByText("Unable to delete board.")).toBeInTheDocument();
        expect(axios.get).not.toHaveBeenCalled();
    });

    it("shows a fallback error when deleting fails without an API response", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.delete).mockRejectedValue(new Error("Network unavailable"));
        renderBoardCard();

        await user.click(screen.getByRole("button", { name: "Delete" }));

        expect(await screen.findByText("Unable to delete board. Please try again."))
            .toBeInTheDocument();
        expect(axios.get).not.toHaveBeenCalled();
    });

    it("favorites a board and reloads the board list", async () => {
        const user = userEvent.setup();
        const { container } = renderBoardCard();
        const starIcon = container.querySelector<SVGElement>("svg.h-5");

        expect(starIcon).not.toBeNull();
        await user.click(starIcon!);

        expect(axios.put).toHaveBeenCalledWith(
            expect.stringContaining("/boards/board-123"),
            {
                company: boardProps.boardCompany,
                url: boardProps.boardUrl,
                isFavorite: true,
            },
            { headers: { Authorization: "Bearer test-id-token" } }
        );
        expect(axios.get).toHaveBeenCalledWith(
            expect.stringContaining("/boards"),
            { headers: { Authorization: "Bearer test-id-token" } }
        );
    });

    it("unfavorites a board and reloads the board list", async () => {
        const user = userEvent.setup();
        const { container } = renderBoardCard({ isFavorite: true });
        const starIcon = container.querySelector<SVGElement>("svg.h-5");

        expect(starIcon).not.toBeNull();
        await user.click(starIcon!);

        expect(axios.put).toHaveBeenCalledWith(
            expect.stringContaining("/boards/board-123"),
            {
                company: boardProps.boardCompany,
                url: boardProps.boardUrl,
                isFavorite: false,
            },
            { headers: { Authorization: "Bearer test-id-token" } }
        );
        expect(axios.get).toHaveBeenCalledWith(
            expect.stringContaining("/boards"),
            { headers: { Authorization: "Bearer test-id-token" } }
        );
    });
});

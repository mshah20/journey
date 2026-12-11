import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import BoardsPage from "../../pages/BoardsPage";

const pageMocks = vi.hoisted(() => ({
    idToken: "test-id-token" as string | null,
    boards: [] as Array<{
        id: string;
        company: string;
        url: string;
        isFavorite: boolean;
    }>,
    boardsLoaded: true,
    loadBoards: vi.fn(),
    navigate: vi.fn(),
}));

vi.mock("axios", () => ({
    default: {
        post: vi.fn(),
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

const createApiError = (message: string, status = 500) => Object.assign(new Error(message), {
    isAxiosError: true,
    response: { status, data: { message } },
});

vi.mock("react-router", () => ({
    useNavigate: () => pageMocks.navigate,
}));

vi.mock("../../context/AuthContext", () => ({
    useAuth: () => ({ idToken: pageMocks.idToken }),
}));

vi.mock("../../context/BoardsContext", () => ({
    useBoards: () => ({
        boards: pageMocks.boards,
        boardsLoaded: pageMocks.boardsLoaded,
        loadBoards: pageMocks.loadBoards,
    }),
}));

vi.mock("../../components/NavBar", () => ({
    default: () => null,
}));

describe("BoardsPage", () => {
    beforeEach(() => {
        pageMocks.idToken = "test-id-token";
        pageMocks.boards = [];
        pageMocks.boardsLoaded = true;
        vi.clearAllMocks();
        vi.spyOn(console, "log").mockImplementation(() => undefined);
        vi.spyOn(console, "error").mockImplementation(() => undefined);
        pageMocks.loadBoards.mockResolvedValue(undefined);
        vi.mocked(axios.post).mockResolvedValue({ data: {} } as never);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("loads the boards when they have not been loaded yet", () => {
        pageMocks.boardsLoaded = false;
        const { container } = render(<BoardsPage />);

        expect(pageMocks.loadBoards).toHaveBeenCalledOnce();
        expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Boards" })).not.toBeInTheDocument();
    });

    it("shows the empty state when the user has no boards", () => {
        render(<BoardsPage />);

        expect(screen.getByText("You don't have any boards. Add a board now to get started!"))
            .toBeInTheDocument();
        expect(screen.queryByText("0 boards shown.")).not.toBeInTheDocument();
    });

    it("renders the board count and each board", () => {
        pageMocks.boards = [
            {
                id: "board-1",
                company: "Example One",
                url: "https://one.example.com",
                isFavorite: true,
            },
            {
                id: "board-2",
                company: "Example Two",
                url: "https://two.example.com",
                isFavorite: false,
            },
        ];
        render(<BoardsPage />);

        expect(screen.getByText("2 boards shown.")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Example One" })).toHaveAttribute(
            "href",
            "https://one.example.com"
        );
        expect(screen.getByRole("link", { name: "Example Two" })).toHaveAttribute(
            "href",
            "https://two.example.com"
        );
    });

    it("opens and cancels the add-board form, clearing entered values", async () => {
        const user = userEvent.setup();
        render(<BoardsPage />);

        await user.click(screen.getByRole("button", { name: "Board" }));
        const companyInput = screen.getByLabelText("Company *");
        const urlInput = screen.getByLabelText("URL *");
        await user.type(companyInput, "Example Company");
        await user.type(urlInput, "https://example.com/careers");
        await user.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.queryByLabelText("Company *")).not.toBeInTheDocument();
        expect(screen.queryByLabelText("URL *")).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Board" }));
        expect(screen.getByLabelText("Company *")).toHaveValue("");
        expect(screen.getByLabelText("URL *")).toHaveValue("");
    });

    it("submits a new board with the auth token and refreshes the list", async () => {
        const user = userEvent.setup();
        render(<BoardsPage />);

        await user.click(screen.getByRole("button", { name: "Board" }));
        await user.type(screen.getByLabelText("Company *"), "Example Company");
        await user.type(screen.getByLabelText("URL *"), "https://example.com/careers");
        await user.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledWith(
                expect.stringMatching(/\/boards$/),
                {
                    company: "Example Company",
                    url: "https://example.com/careers",
                },
                { headers: { Authorization: "Bearer test-id-token" } }
            );
            expect(pageMocks.loadBoards).toHaveBeenCalledWith(true);
        });
        expect(screen.queryByLabelText("Company *")).not.toBeInTheDocument();
    });

    it("shows the API error and retains the form values when creating a board fails", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.post).mockRejectedValue(createApiError("Unable to create board."));
        render(<BoardsPage />);

        await user.click(screen.getByRole("button", { name: "Board" }));
        await user.type(screen.getByLabelText("Company *"), "Example Company");
        await user.type(screen.getByLabelText("URL *"), "https://example.com/careers");
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByText("Unable to create board.")).toBeInTheDocument();
        expect(pageMocks.loadBoards).not.toHaveBeenCalled();
        expect(screen.getByLabelText("Company *")).toHaveValue("Example Company");
        expect(screen.getByLabelText("URL *")).toHaveValue("https://example.com/careers");
    });

    it("shows a fallback error when board creation fails without an API response", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.post).mockRejectedValue(new Error("Network unavailable"));
        render(<BoardsPage />);

        await user.click(screen.getByRole("button", { name: "Board" }));
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByText("Unable to create board. Please try again."))
            .toBeInTheDocument();
        expect(pageMocks.loadBoards).not.toHaveBeenCalled();
    });

    it("redirects to login when loading boards returns 401", async () => {
        pageMocks.boardsLoaded = false;
        pageMocks.loadBoards.mockRejectedValue(createApiError("Unauthorized.", 401));
        render(<BoardsPage />);

        await waitFor(() => expect(pageMocks.navigate).toHaveBeenCalledWith("/login"));
    });

    it("shows a server load error and retries the board request", async () => {
        const user = userEvent.setup();
        pageMocks.boardsLoaded = false;
        pageMocks.loadBoards
            .mockRejectedValueOnce(createApiError("Unable to load saved boards."))
            .mockResolvedValueOnce(undefined);
        render(<BoardsPage />);

        expect(await screen.findByText("Unable to load saved boards.")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Try again" }));

        expect(pageMocks.loadBoards).toHaveBeenNthCalledWith(1);
        expect(pageMocks.loadBoards).toHaveBeenNthCalledWith(2, true);
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("shows a fallback load error when the request has no API response", async () => {
        pageMocks.boardsLoaded = false;
        pageMocks.loadBoards.mockRejectedValueOnce(new Error("Network unavailable"));
        render(<BoardsPage />);

        expect(await screen.findByText("Unable to load boards. Please try again."))
            .toBeInTheDocument();
    });

    it("redirects to login when there is no ID token", () => {
        pageMocks.idToken = null;
        pageMocks.boardsLoaded = false;
        render(<BoardsPage />);

        expect(pageMocks.navigate).toHaveBeenCalledWith("/login");
        expect(pageMocks.loadBoards).not.toHaveBeenCalled();
    });
});

import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { BoardsProvider } from "../../context/BoardsProvider";
import { useBoards } from "../../context/useBoards";

vi.mock("axios", () => ({
    default: {
        get: vi.fn(),
    },
}));

vi.mock("../../context/useAuth", () => ({
    useAuth: () => ({ idToken: "test-id-token" }),
}));

const createBoard = (id: string) => ({
    id,
    company: `Company ${id}`,
    url: `https://${id}.example.com/careers`,
    isFavorite: false,
});

const BoardsProbe = () => {
    const { boards, boardsLoaded, loadBoards } = useBoards();
    const [error, setError] = useState("");

    const run = (request: Promise<void>) => {
        setError("");
        void request.catch((requestError: unknown) => {
            setError(requestError instanceof Error ? requestError.message : "Unknown error");
        });
    };

    return (
        <>
            <button onClick={() => run(loadBoards())}>Load boards</button>
            <button onClick={() => run(loadBoards(true))}>Refresh boards</button>
            <output data-testid="boards-state">
                {JSON.stringify({
                    ids: boards.map((board) => board.id),
                    loaded: boardsLoaded,
                })}
            </output>
            <output data-testid="boards-error">{error}</output>
        </>
    );
};

const renderProvider = () => render(
    <BoardsProvider>
        <BoardsProbe />
    </BoardsProvider>
);

const getBoardsState = () => JSON.parse(
    screen.getByTestId("boards-state").textContent ?? ""
) as {
    ids: string[];
    loaded: boolean;
};

describe("BoardsProvider", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(axios.get).mockReset();
        vi.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("loads boards with the auth token and caches the result", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get).mockResolvedValueOnce({
            data: { boards: [createBoard("board-1")] },
        } as never);
        renderProvider();

        await user.click(screen.getByRole("button", { name: "Load boards" }));

        await waitFor(() => {
            expect(getBoardsState()).toEqual({
                ids: ["board-1"],
                loaded: true,
            });
        });
        expect(axios.get).toHaveBeenCalledWith(
            expect.stringMatching(/\/boards$/),
            { headers: { Authorization: "Bearer test-id-token" } }
        );

        await user.click(screen.getByRole("button", { name: "Load boards" }));
        expect(axios.get).toHaveBeenCalledTimes(1);
    });

    it("replaces cached boards when a forced reload succeeds", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get)
            .mockResolvedValueOnce({
                data: { boards: [createBoard("old-board")] },
            } as never)
            .mockResolvedValueOnce({
                data: { boards: [createBoard("new-board")] },
            } as never);
        renderProvider();

        await user.click(screen.getByRole("button", { name: "Load boards" }));
        await waitFor(() => {
            expect(getBoardsState().ids).toEqual(["old-board"]);
        });

        await user.click(screen.getByRole("button", { name: "Refresh boards" }));

        await waitFor(() => {
            expect(getBoardsState()).toEqual({
                ids: ["new-board"],
                loaded: true,
            });
        });
        expect(axios.get).toHaveBeenCalledTimes(2);
    });

    it("marks an empty board response as loaded", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get).mockResolvedValueOnce({
            data: { boards: [] },
        } as never);
        renderProvider();

        await user.click(screen.getByRole("button", { name: "Load boards" }));

        await waitFor(() => {
            expect(getBoardsState()).toEqual({
                ids: [],
                loaded: true,
            });
        });
    });

    it("rethrows an initial load failure and allows a later retry", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get)
            .mockRejectedValueOnce(new Error("Boards unavailable"))
            .mockResolvedValueOnce({
                data: { boards: [createBoard("board-1")] },
            } as never);
        renderProvider();

        await user.click(screen.getByRole("button", { name: "Load boards" }));

        await waitFor(() => {
            expect(screen.getByTestId("boards-error")).toHaveTextContent("Boards unavailable");
        });
        expect(getBoardsState()).toEqual({
            ids: [],
            loaded: false,
        });

        await user.click(screen.getByRole("button", { name: "Load boards" }));

        await waitFor(() => {
            expect(getBoardsState()).toEqual({
                ids: ["board-1"],
                loaded: true,
            });
        });
        expect(axios.get).toHaveBeenCalledTimes(2);
    });

    it("retains cached boards when a forced refresh fails", async () => {
        const user = userEvent.setup();
        vi.mocked(axios.get)
            .mockResolvedValueOnce({
                data: { boards: [createBoard("board-1")] },
            } as never)
            .mockRejectedValueOnce(new Error("Refresh unavailable"));
        renderProvider();

        await user.click(screen.getByRole("button", { name: "Load boards" }));
        await waitFor(() => {
            expect(getBoardsState().loaded).toBe(true);
        });

        await user.click(screen.getByRole("button", { name: "Refresh boards" }));

        await waitFor(() => {
            expect(screen.getByTestId("boards-error")).toHaveTextContent("Refresh unavailable");
        });
        expect(getBoardsState()).toEqual({
            ids: ["board-1"],
            loaded: true,
        });
        expect(axios.get).toHaveBeenCalledTimes(2);
    });
});

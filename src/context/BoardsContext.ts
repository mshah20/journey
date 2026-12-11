import { createContext } from "react";
import type { Board } from "../types/BoardsPage";

export type BoardsContextType = {
    boards: Board[];
    boardsLoaded: boolean;
    loadBoards: (force?: boolean) => Promise<void>;
};

const BoardsContext = createContext<BoardsContextType | null>(null);

export default BoardsContext;

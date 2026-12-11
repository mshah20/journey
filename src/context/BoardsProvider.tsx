import { useState, type ReactNode } from "react";
import axios from "axios";
import BoardsContext from "./BoardsContext";
import { useAuth } from "./useAuth";
import type { Board } from "../types/BoardsPage";

type BoardsProviderProps = {
    children: ReactNode;
};

export const BoardsProvider = ({ children }: BoardsProviderProps) => {
    const [boards, setBoards] = useState<Board[]>([]);
    const [boardsLoaded, setBoardsLoaded] = useState(false);
    const { idToken } = useAuth();

    const fetchBoards = async () => {
        try {
            const { data } = await axios.get<{ boards: Board[] }>(`${import.meta.env.VITE_API_BASE_URL}/boards`, {
                headers: {
                    Authorization: `Bearer ${idToken}`
                }
            });

            return data.boards;
        } catch (error: unknown) {
            console.error(error);
            throw error;
        }
    };

    const loadBoards = async (force = false) => {
        try {
            if (boardsLoaded && !force) { return; }

            const loadedBoards = await fetchBoards();
            setBoards(loadedBoards ?? []);
            setBoardsLoaded(true);
        } catch (error: unknown) {
            console.error("Failed to load boards:", error);
            throw error;
        }
    };

    return (
        <BoardsContext.Provider value={{ boards, boardsLoaded, loadBoards }}>
            {children}
        </BoardsContext.Provider>
    );
};

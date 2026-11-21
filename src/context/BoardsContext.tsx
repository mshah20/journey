import { createContext, useContext, useState } from "react";
import { useAuth } from "./AuthContext";
import axios from "axios";

import type { Board } from "../types/BoardsPage";

type BoardsContextType = {
    boards: Board[];
    boardsLoaded: boolean;
    loadBoards: (force?: boolean) => Promise<void>;
}

type BoardsProviderProps = {
    children: React.ReactNode;
}

const BoardsContext = createContext<BoardsContextType | null>(null)

export const BoardsProvider = ({ children }: BoardsProviderProps) => {
    const [boards, setBoards] = useState<Board[]>([])
    const [boardsLoaded, setBoardsLoaded] = useState(false)
    const { idToken } = useAuth()

    const fetchBoards = async () => {
        try {
            const { data } = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/boards`, {
                headers: {
                    Authorization: `Bearer ${idToken}`
                }
            });

            return data.boards

        } catch (error: any) {
            console.error(error);
            throw error
        } 
    }

    const loadBoards = async (force = false) => {
        try {
            if (boardsLoaded && !force) { return }

            const boards = await fetchBoards()
            console.log("Loaded boards")
            setBoards(boards ?? [])
            setBoardsLoaded(true)
        } catch (error: any) {
            console.error("Failed to load boards:", error)
            throw error
        }
    }   

    return (
        <BoardsContext.Provider 
            value={{ boards, boardsLoaded, loadBoards }}
        >
            {children}
        </BoardsContext.Provider>
    )
}

export const useBoards = () => {
    const ctx = useContext(BoardsContext)

    if (!ctx) {
        throw new Error("useBoards must be used inside a BoardsProvider")
    }

    return ctx
}

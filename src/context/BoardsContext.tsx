import { createContext, useContext, useState } from "react";

type BoardsContextType = {
    boards: any[]
    setBoards: React.Dispatch<React.SetStateAction<any[]>>
}

type BoardsProviderProps = {
    children: React.ReactNode;
  };
  

const BoardsContext = createContext<BoardsContextType | null>(null)

export const BoardsProvider = ({ children }: BoardsProviderProps) => {
    const [boards, setBoards] = useState<any[]>([]);

    return (
        <BoardsContext.Provider value={{ boards, setBoards }}>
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

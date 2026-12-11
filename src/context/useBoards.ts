import { useContext } from "react";
import BoardsContext from "./BoardsContext";

export const useBoards = () => {
    const context = useContext(BoardsContext);

    if (!context) {
        throw new Error("useBoards must be used inside a BoardsProvider");
    }

    return context;
};

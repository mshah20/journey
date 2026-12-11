import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import NavBar from "../components/NavBar";
import { PlusIcon, EllipsisHorizontalIcon } from "@heroicons/react/24/outline";
import BoardCard from "../components/BoardsPage/BoardCard";
import { inputs } from "../data/BoardsPage";
import ModalInput from "../components/Dashboard/ModalInput";
import axios from "axios";
import { useNavigate } from "react-router";
import { useBoards } from "../context/BoardsContext";
import { showNotification, type NotificationState } from "../utils/showNotification";
import ErrorPopup from "../components/ErrorPopup";

const BoardsPage = () => {
    const { idToken } = useAuth();
    const navigate = useNavigate();

    const { boards, boardsLoaded, loadBoards } = useBoards()
    const [showNewBoardModal, setShowNewBoardModal] = useState<boolean>(false)
    const [boardsLoadError, setBoardsLoadError] = useState("")
    const [company, setCompany] = useState<string>("")
    const [url, setUrl] = useState<string>("")
    const [notification, setNotification] = useState<NotificationState>({
        message: '',
        show: false
    })

    const inputStates = [{
        "value": company,
        "setValue": setCompany
    }, {
        "value": url,
        "setValue": setUrl
    }]
    
    const handleCloseModal = () => {
        setShowNewBoardModal(false)
        setCompany("")
        setUrl("")
    }

    const handleBoardsLoadError = useCallback((error: unknown) => {
        console.error("Failed to load boards:", error)
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            navigate('/login')
            return
        }

        const message = axios.isAxiosError<{ message?: unknown }>(error) &&
            typeof error.response?.data?.message === "string"
            ? error.response.data.message
            : "Unable to load boards. Please try again."
        setBoardsLoadError(message)
    }, [navigate])

    const retryLoadBoards = () => {
        setBoardsLoadError("")
        void loadBoards(true).catch(handleBoardsLoadError)
    }

    const handleSaveBoard = async () => {
        const form = {
            company,     
            url
        }

        try {
            await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/boards`, 
                form,
                {
                    headers: {
                        Authorization: `Bearer ${idToken}`
                    }
                }
            )
    
            console.log('Added board successfully.')
            await loadBoards(true)
            handleCloseModal()
            
        } 
        catch (error) {            
            console.error(error)
            const message = axios.isAxiosError<{ message?: unknown }>(error) &&
                typeof error.response?.data?.message === "string"
                ? error.response.data.message
                : "Unable to create board. Please try again."
            showNotification(setNotification, message)
        }
    }

    useEffect(() => {
        if (!idToken) {
            navigate('/login');
            return
        }

        if (!boardsLoaded) {
            void loadBoards().catch(handleBoardsLoadError)
        }
    }, [idToken, boardsLoaded, loadBoards, navigate, handleBoardsLoadError])

    return (
        <>
            <div className="fixed z-[-100] bg-[radial-gradient(ellipse_90%_35%_at_bottom_center,var(--color-lime-900)_5%,#111111_50%)] blur-sm inset-0 min-h-screen"></div>
  
            <NavBar />

            {notification.show && 
                <ErrorPopup message={notification.message} />
            }

            {!boardsLoaded ? (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                    {boardsLoadError ? (
                        <div role="alert">
                            <p>{boardsLoadError}</p>
                            <button
                                className="mt-2 text-lime-300 hover:underline"
                                onClick={retryLoadBoards}
                            >
                                Try again
                            </button>
                        </div>
                    ) : (
                        <div className="animate-pulse">
                            <EllipsisHorizontalIcon className="h-8" />
                        </div>
                    )}
                </div>
            ) : (
                <div className="mx-auto py-20 md:max-w-[60vw]">
                    <div className="flex justify-between px-3 md:px-0 mb-16">
                        <h1 className="text-3xl">Boards</h1>
                        <button className="flex items-center justify-center px-4 py-2 rounded-md text-lime-300 border border-lime-300
                                hover:bg-lime-300 hover:text-gray-800 hover:shadow-lg hover:shadow-lime-300/50 hover:cursor-pointer
                                duration-300"
                            onClick={() => setShowNewBoardModal(true)}
                        >
                            <PlusIcon className="h-5" />
                            <span className="leading-none">Board</span>
                        </button>        
                    </div>

                    {showNewBoardModal && (
                        <div className="h-62 w-full mb-4 p-4 rounded-xl border border-gray-600/50 shadow shadow-lime-300/50">
                            {inputs.map((input, index) => (
                                <ModalInput 
                                    id={input.id}
                                    label={input.label}
                                    type={input.type}
                                    tag={input.tag}
                                    value={inputStates[index].value}
                                    setValue={inputStates[index].setValue}
                                    placeholder={input.placeholder}
                                    isRequired={input.isRequired}
                                    key={input.id}
                                />
                            ))}

                            <div className="mt-7 flex justify-center gap-3">
                                <button className="px-6 py-2 rounded-md
                                    hover:bg-gray-200 hover:text-gray-800 hover:shadow-lg hover:shadow-gray-200/50 hover:cursor-pointer
                                    duration-300"
                                    onClick={() => handleCloseModal()}    
                                >
                                    Cancel
                                </button>
                                <button className="px-6 py-2 rounded-md text-lime-300 border border-lime-300
                                    hover:bg-lime-300 hover:text-gray-800 hover:shadow-lg hover:shadow-lime-300/50 hover:cursor-pointer
                                    duration-300"
                                    onClick={handleSaveBoard}
                                    >
                                    Save
                                </button>
                            </div>
                        </div>
                    )}

                    {(boards.length === 0) ? (
                        <div>
                            <p className="text-gray-500 text-center">You don't have any boards. Add a board now to get started!</p>
                        </div>
                    ) : (
                        <>
                            <p className="text-gray-500 text-right text-sm mb-4">{boards.length} boards shown.</p>

                            <div className="flex flex-col gap-4">
                                {boards?.map((board) => (
                                    <BoardCard 
                                        id={board.id}
                                        boardCompany={board.company}
                                        boardUrl={board.url}
                                        isFavorite={board.isFavorite}
                                        key={board.id}
                                    />
                                ))}
                            </div>
                        </>
                    )}                    
                </div>
            )}            
        </>
    )
}

export default BoardsPage;
import { useState, useEffect } from "react";
import NavBar from "../components/NavBar";
import { PlusIcon } from "@heroicons/react/24/outline";
import BoardCard from "../components/BoardsPage/BoardCard";
import { inputs } from "../data/BoardsPage";
import ModalInput from "../components/Dashboard/ModalInput";
import axios from "axios";
import { useNavigate } from "react-router";
import { useBoards } from "../context/BoardsContext";

const BoardsPage = () => {
    const idToken = localStorage.getItem("idToken");
    const navigate = useNavigate();

    const { boards, setBoards } = useBoards()
    const [showNewBoardModal, setShowNewBoardModal] = useState<boolean>(false)
    const [company, setCompany] = useState<string>("")
    const [url, setUrl] = useState<string>("")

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

    const handleSaveBoard = async () => {
        const form = {
            company,     
            url
        }

        try {
            await axios.post(
                "http://localhost:3000/boards", 
                form,
                {
                    headers: {
                        Authorization: `Bearer ${idToken}`
                    }
                }
            )
    
            console.log('Added board successfully.')
            handleCloseModal()
            loadBoards()
        } 
        catch (error: any) {            
            console.error(error.message)
        }
    }

    const fetchBoards = async () => {
        try {
            const { data } = await axios.get("http://localhost:3000/boards", {
                headers: {
                    Authorization: `Bearer ${idToken}`
                }
            });

            return data.boards
        } catch (error: any) {
            console.error(error);
            
            if (error.status == 401) {
                navigate('/login')
            }
        } 
    }

    const loadBoards = async () => {
        const boards = await fetchBoards()
        console.log("fe: boards =", boards)
        setBoards(boards)
    }   

    useEffect(() => {
        if (!idToken) {
            navigate('/login');
        }

        if (boards.length === 0) {
            loadBoards()    
        }
    }, [idToken])

    return (
        <>
            <div className="fixed z-[-100] bg-[radial-gradient(ellipse_90%_35%_at_bottom_center,var(--color-lime-900)_5%,#111111_50%)] blur-sm inset-0 min-h-screen"></div>
            {/* <div className="fixed z-[-100] bg-[linear-gradient(to_top,var(--color-lime-600)_0%,var(--color-lime-600)_10%,#111111_10%,#111111_100%)] blur-lg inset-0 min-h-screen"></div> */}

            <NavBar />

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

                <p className="text-gray-500 text-right text-sm mb-4">{boards.length} boards shown.</p>

                <div className="flex flex-col gap-4">
                    {boards?.map((board: any) => (
                        <BoardCard 
                            id={board.id}
                            boardCompany={board.company}
                            boardUrl={board.url}
                            isFavorite={board.isFavorite}
                            onBoardChanged={loadBoards}
                            key={board.id}
                        />
                    ))}
                </div>
                
            </div>
        </>
    )
}

export default BoardsPage;
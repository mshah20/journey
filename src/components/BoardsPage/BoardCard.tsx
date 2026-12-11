import { useState, useEffect } from 'react';
import { ChevronDownIcon,
    ChevronUpIcon,
    StarIcon as StarOutlineIcon
} from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';
import { inputs } from "../../data/BoardsPage";
import ModalInput from '../Dashboard/ModalInput';
import axios from "axios";
import { showNotification, type NotificationState } from '../../utils/showNotification';
import ErrorPopup from '../ErrorPopup';
import { useAuth } from '../../context/AuthContext';
import { useBoards } from '../../context/BoardsContext';

type Props = {
    id: string;
    boardCompany: string;
    boardUrl: string;
    isFavorite: boolean;
}

const getApiErrorMessage = (error: unknown, fallback: string) => (
    axios.isAxiosError<{ message?: unknown }>(error) && typeof error.response?.data?.message === "string"
        ? error.response.data.message
        : fallback
)

const BoardCard = ({ id, boardCompany, boardUrl, isFavorite }: Props) => {
    const { idToken } = useAuth()
    const { loadBoards } = useBoards()

    const [isOpen, setIsOpen] = useState(false);
    const [company, setCompany] = useState<string>(boardCompany)
    const [url, setUrl] = useState<string>(boardUrl)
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

    const handleDeleteBoard = async (boardId: string) => {
        try {
            await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/boards/${boardId}`, {
                headers: {
                    Authorization: `Bearer ${idToken}`
                }
            })

            console.log('Deleted board successfully.')
            await loadBoards(true)            
            setIsOpen(false)
            

        } catch (error) {
            console.error(error)
            showNotification(setNotification, getApiErrorMessage(error, "Unable to delete board. Please try again."))
        }
    }

    const handleUpdateBoard = async (boardId: string, changeFavorite: boolean) => {
        try {
            const newFavorite = changeFavorite ? !isFavorite : isFavorite

            const updates = { company, url, isFavorite: newFavorite }

            await axios.put(`${import.meta.env.VITE_API_BASE_URL}/boards/${boardId}`,
                updates,
                {
                    headers: {
                        Authorization: `Bearer ${idToken}`
                    }
                }
            )

            console.log('Updated board successfully.')
            await loadBoards(true)
            setIsOpen(false)            

        } catch (error) {
            console.error(error)
            showNotification(setNotification, getApiErrorMessage(error, "Unable to update board. Please try again."))
        }
    }

    useEffect(() => {
        setCompany(boardCompany)
        setUrl(boardUrl)
    }, [
        boardCompany,
        boardUrl,
        isFavorite,        
    ])

    return (
        <div>
            {notification.show && 
                <ErrorPopup message={notification.message} />
            }

            <div className={`flex justify-between items-center h-16 w-full rounded-t-xl bg-carbon/60 border border-gray-600/50
                    group  ease-in-out duration-200 hover:bg-linear-to-r/hsl from-slate-900 to-emerald-950
                    ${isOpen ? 'bg-linear-to-r/hsl' : 'rounded-b-xl'}
                `}            
            >
                <a className={`flex items-center w-full h-full hover:cursor-pointer
                    ${isOpen ? 'rounded-tl-xl pointer-events-none cursor-default' : 'rounded-l-xl'}`}
                    href={boardUrl}
                    target="_blank"
                >
                    <h1 className="ml-6">{boardCompany}</h1>
                </a>
                
                <div className='flex h-full items-center'>
                    <div 
                        className={`${isFavorite ? '' : 'invisible'} group-hover:visible flex h-full w-12 items-center justify-center cursor-pointer hover:scale-125 duration-100 ease-in active:scale-90`}
                        onClick={() => handleUpdateBoard(id, true)}
                    >
                        {isFavorite ? <StarIcon className='h-5 text-lime-300'/> : <StarOutlineIcon className='h-5 text-lime-300' />}
                    </div>
                    
                    <div className={`${isOpen ? '' : 'invisible'} group-hover:visible flex h-full w-12 items-center justify-center rounded-r-xl`}
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        {isOpen ? <ChevronUpIcon className="h-6" /> : <ChevronDownIcon className="h-6" />}      
                    </div>                    
                </div>
                
            </div>

            <div
                className={`overflow-hidden transition-[max-height] duration-300 ease-in-out 
                     
                    ${isOpen ? 'bg-[#111111]/50 max-h-62 border border-b-gray-600/50 border-x-gray-600/50 border-t-0 rounded-b-xl' : 'max-h-0'}`
                }
            >
                <div className="h-62 p-4">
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
                        <button className="px-6 py-2 rounded-md text-red-300 
                            hover:bg-red-300 hover:text-gray-800 hover:shadow-lg hover:shadow-red-300/50 hover:cursor-pointer
                            duration-300"
                            onClick={() => handleDeleteBoard(id)}    
                        >
                            Delete
                        </button>
                        <button className="px-6 py-2 rounded-md text-lime-300 border border-lime-300
                            hover:bg-lime-300 hover:text-gray-800 hover:shadow-lg hover:shadow-lime-300/50 hover:cursor-pointer
                            duration-300"
                            onClick={() => handleUpdateBoard(id, false)}
                        >
                            Update
                        </button>
                    </div>
                </div>
            </div>   
        </div>
    )
}
 
export default BoardCard;
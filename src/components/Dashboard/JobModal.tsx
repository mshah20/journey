import { InformationCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useState, useEffect } from "react";
import { useAuth } from "../../context/useAuth";
import { inputs } from "../../data/Dashboard";
import ModalInput from "./ModalInput";
import axios from "axios";
import { showNotification, type NotificationState } from "../../utils/showNotification";
import getApiErrorMessage from "../../utils/getApiErrorMessage";
import ErrorPopup from "../ErrorPopup";
import { useApplications } from "../../context/useApplications";

type Props = {
    isOpen: boolean;
    setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
    id: string;
    jobBoard: string;
    jobUrl: string;
    jobTitle: string;
    jobCompany: string;
    jobCompanyURL: string;
    jobDesc: string;
    jobDate: string;
    jobStatus: string;
    setCardIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const JobModalContent = ({ isOpen, setIsOpen, setCardIsOpen, id, jobBoard, jobUrl, jobTitle, jobCompany, jobCompanyURL, jobDesc, jobDate, jobStatus }: Props) => {
    const { idToken } = useAuth();
    
    const [board, setBoard] = useState<string>(jobBoard)
    const [url, setUrl] = useState<string>(jobUrl)
    const [title, setTitle] = useState<string>(jobTitle)
    const [company, setCompany] = useState<string>(jobCompany)
    const [companyURL, setCompanyURL] = useState<string>(jobCompanyURL)
    const [description, setDescription] = useState<string>(jobDesc)
    const [date, setDate] = useState<string>( jobDate );
    const [status, setStatus] = useState<string>(jobStatus)
    const { loadDashboardApps } = useApplications()

    const [notification, setNotification] = useState<NotificationState>({
        message: '',
        show: false
    })

    const inputStates = [{
        "value": title,
        "setValue": setTitle
    }, {
        "value": company,
        "setValue": setCompany
    }, {
        "value": companyURL,
        "setValue": setCompanyURL
    }, {
        "value": description,
        "setValue": setDescription
    }, {
        "value": date,
        "setValue": setDate
    }]

    const handleMinimizeModal = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) {            
            setIsOpen(false)
            setCardIsOpen(false)        
        }
    }

    const handleCloseModal = () => {            
        setIsOpen(false)
        setCardIsOpen(false)
        setBoard(jobBoard)
        setUrl(jobUrl)
        setTitle(jobTitle)
        setCompany(jobCompany)
        setCompanyURL(jobCompanyURL)
        setDescription(jobDesc)
        setDate(jobDate)
        setStatus(jobStatus)        
    }

    const handleDeleteJob = async (jobId: string) => {
        try {
            await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/jobs/${jobId}`, {
                headers: {
                    Authorization: `Bearer ${idToken}`
                }
            })

            console.log('Deleted job successfully.')
            await loadDashboardApps(true)
            handleCloseModal()        

        } catch (error) {
            console.error(error)
            showNotification(setNotification, getApiErrorMessage(error, "Unable to delete application. Please try again."))
        }
    }

    const handleUpdateJob = async (jobId: string) => {
        try {
            const updates = {
                jobBoard: board,
                jobUrl: url,
                title,
                company,
                companyURL,
                description,
                date,
                status, 
            }

            await axios.put(`${import.meta.env.VITE_API_BASE_URL}/jobs/${jobId}`, updates,
            {
                headers: {
                    Authorization: `Bearer ${idToken}`
                }
            })

            console.log('Updated job successfully.')
            await loadDashboardApps(true)
            handleCloseModal()

        } catch (error) {
            console.error(error)
            showNotification(setNotification, getApiErrorMessage(error, "Unable to update application. Please try again."))
        }
    }

    useEffect(() => {
        const handleEscKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false)
                setCardIsOpen(false)
            }
        }

        window.addEventListener("keydown", handleEscKey)

        return () => window.removeEventListener("keydown", handleEscKey)
    }, [setIsOpen, setCardIsOpen])

    if (!isOpen) return null

    return (
        <div className="absolute inset-0 top-0 left-0 z-20 bg-black/50 backdrop-blur-xs
            min-w-[800px] flex items-center justify-center"
            onClick={handleMinimizeModal}    
        >
            {notification.show && 
                <ErrorPopup message={notification.message} />
            }

            <div className="relative w-[900px] min-w-[700px] max-w-[85%] h-[600px] max-h-[85vh] overflow-y-auto p-6 rounded-md bg-carbon">
                <button className="absolute top-3 right-3 cursor-pointer"
                    onClick={() => handleCloseModal()}
                >
                    <XMarkIcon className="h-6" />
                </button>

                <h1 className="text-3xl font-bold">
                    Job Board
                </h1>               

                <div className="mt-10 grid grid-cols-7 items-center">
                    <label htmlFor="job-boards"
                        className="col-span-1"
                    >
                        Job Board:
                    </label>
                    <select id="job-boards"
                        className="col-span-6 border border-white/50 p-2 rounded-md"
                        value={board}
                        onChange={(e) => setBoard(e.target.value)}
                    >
                        <option value="linkedin">LinkedIn</option>
                        <option value="other">Other</option>
                    </select>
                </div>

                <div className="mt-4 grid grid-cols-7 items-center gap-3">
                    <label htmlFor="job-url"
                        className="col-span-1"
                    >
                        URL:
                    </label>
                    <input id="job-url" 
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="col-span-6 border border-white/50 outline-none p-2 rounded-md"
                        placeholder="https://www.linkedin.com/jobs/view/0123456789/"
                    />
                </div>

                <h1 className="mt-18 text-3xl font-bold">
                    Job Posting
                </h1>

                <div className="flex gap-1 mt-4 w-min whitespace-nowrap">
                    <InformationCircleIcon className="h-4" />
                    <span className="text-xs italic">
                        * Denotes a required field.
                    </span>
                </div>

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

                <div className="mt-6 grid grid-cols-7 items-center">
                    <label className="col-span-1">Status:</label>
                    <div className="col-span-6 grid grid-cols-4 gap-3">
                        <button className={`col-span-1 w-full border border-amber-300 text-center py-2 rounded-md hover:cursor-pointer
                            ${status === "applied" ? "bg-amber-300 text-gray-800 shadow-lg shadow-amber-300/50 duration-300" : ""}`}
                            onClick={() => setStatus("applied")}
                        >
                            Applied
                        </button>
                        
                        <button className={`col-span-1 w-full border border-gray-400 text-center py-2 rounded-md hover:cursor-pointer
                            ${status === "rejected" ? "bg-gray-400 text-gray-800 shadow-lg shadow-gray-400/50 duration-300" : ""}`}
                            onClick={() => setStatus("rejected")}
                        >
                            Rejected
                        </button>
                        
                        <button className={`col-span-1 w-full border border-blue-400 text-center py-2 rounded-md hover:cursor-pointer
                            ${status === "offered" ? "bg-blue-400 text-gray-800 shadow-lg shadow-blue-400/50 duration-300" : ""}`}
                            onClick={() => setStatus("offered")}
                        >
                            Offered
                        </button>
                        
                        <button className={`col-span-1 w-full border border-green-400 text-center py-2 rounded-md hover:cursor-pointer
                            ${status === "accepted" ? "bg-green-400 text-gray-800 shadow-lg shadow-green-400/50 duration-300" : ""}`}
                            onClick={() => setStatus("accepted")}
                        >
                            Accepted
                        </button>
                    </div>
                </div>

                <div className="mt-12 flex justify-center gap-3">
                    <button className="px-6 py-2 rounded-md
                        hover:bg-gray-200 hover:text-gray-800 hover:shadow-lg hover:shadow-gray-200/50 hover:cursor-pointer
                        duration-300"
                        onClick={() => handleCloseModal()}
                    >
                        Cancel
                    </button>
                    <button className="px-6 py-2 rounded-md text-red-300
                        hover:bg-red-300 hover:text-gray-800 hover:shadow-lg hover:shadow-red-300/50 hover:cursor-pointer
                        duration-300"
                        onClick={() => handleDeleteJob(id)}    
                    >
                        Delete
                    </button>
                    <button className="px-6 py-2 rounded-md text-lime-300 border border-lime-300
                        hover:bg-lime-300 hover:text-gray-800 hover:shadow-lg hover:shadow-lime-300/50 hover:cursor-pointer
                        duration-300"
                        onClick={() => handleUpdateJob(id)}
                        >
                        Update
                    </button>
                </div>                

                {description && (
                    <>
                        <hr className="mt-18"/>

                        <h1 className="mt-4 mb-6 text-3xl font-bold">
                            Description Preview
                        </h1>
                    </>                    
                )}

                <div
                    className="rendered-html"
                    dangerouslySetInnerHTML={{ __html: description }}
                />
            </div>            
        </div>
    )
}

const JobModal = (props: Props) => (
    <JobModalContent
        key={JSON.stringify([
            props.id,
            props.jobBoard,
            props.jobUrl,
            props.jobTitle,
            props.jobCompany,
            props.jobCompanyURL,
            props.jobDesc,
            props.jobDate,
            props.jobStatus,
        ])}
        {...props}
    />
)

export default JobModal;
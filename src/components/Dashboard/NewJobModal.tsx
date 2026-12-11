import { XMarkIcon, InformationCircleIcon } from "@heroicons/react/24/outline";
import { useState, useEffect } from "react";
import { useAuth } from "../../context/useAuth";
import { inputs } from "../../data/Dashboard";
import ModalInput from "./ModalInput";
import axios from "axios";
import DOMPurify from "dompurify";
import ErrorPopup from "../ErrorPopup";
import { showNotification, type NotificationState } from "../../utils/showNotification";
import getApiErrorMessage from "../../utils/getApiErrorMessage";
import { useApplications } from "../../context/useApplications";

type ImportState = "idle" | "loading" | "success" | "failed";

type Props = {
    isOpen: boolean;
    setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const NewJobModal = ({ isOpen, setIsOpen }: Props) => {
    const { idToken } = useAuth();
    const { loadDashboardApps } = useApplications()

    const [jobBoard, setJobBoard] = useState<string>("linkedin")
    const [jobURL, setJobURL] = useState<string>("")
    const [importState, setImportState] = useState<ImportState>("idle");
    const [showImportError, setShowImportError] = useState<boolean>(false);
    const [importErrorMsg, setImportErrorMsg] = useState<string>("")
    const [notification, setNotification] = useState<NotificationState>({
        message: '',
        show: false
    })

    const [title, setTitle] = useState<string>("")
    const [company, setCompany] = useState<string>("")
    const [companyURL, setCompanyURL] = useState<string>("")
    const [description, setDescription] = useState<string>("")
    const [date, setDate] = useState<string>( new Date().toISOString().split("T")[0] );
    const [status, setStatus] = useState<string>("applied")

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
        }
    }

    const handleCloseModal = () => {
        setIsOpen(false)
        setJobURL("")
        setImportState("idle")
        setTitle("")
        setCompany("")
        setCompanyURL("")
        setDescription("")
        setStatus("applied")
        setDate( new Date().toISOString().split("T")[0] )
    }

    const fetchJobDetails = async (link: string) => {
        try {
            const { data } = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/import?url=${link}`)            
            return data
        } catch (error) {
            console.error(error);
            setImportErrorMsg(getApiErrorMessage(error, "Unable to import job details. Please try again."))
        }    
    }

    const handleImport = async (link: string) => {
        setImportState("loading");

        const res = await fetchJobDetails(link)

        if (res != undefined) {
            setJobURL(res.jobURL)
            setTitle(res.jobTitle)
            setCompany(res.companyName)
            setCompanyURL(res.companyURL)
            setDescription(DOMPurify.sanitize(res.description))
    
            setImportState("success")
            setShowImportError(false)
        } else {
            setImportState("failed")
            setShowImportError(true)
        }
    }

    const handleSaveJob = async () => {
        if (!title || !company || !date) {
            return
        }

        try {
            const form = {
                jobBoard,     
                jobURL,
                title,
                company,
                companyURL,
                description,
                date,
                status
            }
    
            await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/jobs`, 
                form,
                {
                    headers: {
                        Authorization: `Bearer ${idToken}`
                    }
                }
            )

            console.log('Added job successfully.')
            await loadDashboardApps(true)
            handleCloseModal()

        } catch (error) {
            console.error(error)
            showNotification(setNotification, getApiErrorMessage(error, "Unable to save application. Please try again."))
        }
    }

    useEffect(() => {
        const handleEscKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false)
            }
        }

        window.addEventListener("keydown", handleEscKey)

        return () => window.removeEventListener("keydown", handleEscKey)
    }, [setIsOpen])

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
                    Import a Job
                </h1>

                <div className="flex gap-1 mt-4 w-min whitespace-nowrap">
                    <InformationCircleIcon className="h-4" />
                    <span className="text-xs">
                        The first import may take a moment.
                    </span>
                </div>

                <div className="mt-10 grid grid-cols-7 items-center">
                    <label htmlFor="job-boards"
                        className="col-span-1"
                    >
                        Job Board
                    </label>
                    <select id="job-boards"
                        className="col-span-6 border border-white/50 p-2 rounded-md"
                        value={jobBoard}
                        onChange={(e) => setJobBoard(e.target.value)}
                    >
                        <option value="linkedin">LinkedIn</option>
                        <option value="other">Other</option>
                    </select>
                </div>

                <div className="mt-4 grid grid-cols-7 items-center gap-3">
                    <label htmlFor="job-url"
                        className="col-span-1"
                    >
                        URL
                    </label>
                    <input id="job-url" 
                        value={jobURL}
                        onChange={(e) => setJobURL(e.target.value)}
                        className="col-span-5 border border-white/50 outline-none p-2 rounded-md"
                        placeholder="https://www.linkedin.com/jobs/view/0123456789/"
                    />

                    <button
                        disabled={importState === "loading"}
                        onClick={() => handleImport(jobURL)}
                        className="col-span-1 py-2 rounded-md bg-lime-300 text-gray-800 flex items-center justify-center gap-2 cursor-pointer
                        hover:bg-lime-400 active:scale-95 duration-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {importState === "loading" && (
                            <svg className="size-5 animate-spin" 
                                viewBox="0 0 24 24" 
                                fill="none"
                            >
                                <path
                                    d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                />
                            </svg>
                        )}

                        {importState === "success" && (
                            <svg className="size-5 text-green-600" 
                                viewBox="0 0 24 24" 
                                fill="none"
                            >
                                <path
                                    d="M4.5 12.75l6 6 9-13.5"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        )}

                        Import
                    </button>
                </div>

                {showImportError && (
                    <div className="mt-4 grid grid-cols-7 items-center gap-3">
                        <div className="col-spans-1 "></div>
                        <p className="col-span-6 bg-red-400/50 border text-red-100 border-none p-2 rounded-md">
                        {importErrorMsg} 
                        </p>
                    </div>
                )}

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
                    <label className="col-span-1">Status</label>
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
                    <button className="px-6 py-2 rounded-md border border-white/75
                        hover:bg-gray-200 hover:text-gray-800 hover:shadow-lg hover:shadow-gray-200/50 hover:cursor-pointer
                        duration-300"
                        onClick={() => handleCloseModal()}
                    >
                        Cancel
                    </button>
                    <button className="px-6 py-2 rounded-md text-lime-300 border border-lime-300
                        hover:bg-lime-300 hover:text-gray-800 hover:shadow-lg hover:shadow-lime-300/50 hover:cursor-pointer
                        duration-300"
                        onClick={handleSaveJob}    
                    >
                        Save
                    </button>
                </div>

                {description && (
                    <h1 className="mt-18 mb-6 text-3xl font-bold">
                        Description Preview
                    </h1>
                )}

                <div
                    className="rendered-html"
                    dangerouslySetInnerHTML={{ __html: description }}
                />
            </div>            
        </div>     
    )
}

export default NewJobModal;
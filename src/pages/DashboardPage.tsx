import NavBar from "../components/NavBar";
import { PlusIcon, EllipsisHorizontalIcon } from "@heroicons/react/24/outline";
import NewJobModal from "../components/Dashboard/NewJobModal";
import { useState, useEffect } from 'react'
import JobCard from "../components/Dashboard/JobCard";
import { useNavigate } from "react-router";
import { useApplications } from "../context/ApplicationsContext";

const DashboardPage = () => {
    const navigate = useNavigate()
    const [newModalIsOpen, setNewModalIsOpen] = useState<boolean>(false)
    const [jobCardIsOpen, setJobCardIsOpen] = useState<boolean>(false)
    const idToken = localStorage.getItem("idToken")
    const { applications, applicationsLoaded, loadApps } = useApplications()

    useEffect(() => {  
        if (!idToken) {
            navigate('/login');
        }

        const init = async () => {
            try {
                if (!applicationsLoaded) {
                    await loadApps()
                }
            } catch (error: any) {
                if (error.response?.status === 401) {
                    navigate('/login')
                }
            }
        }
    
        init()
    }, [idToken, applicationsLoaded])

    return (
        <div className={`h-screen ${(newModalIsOpen || jobCardIsOpen) ? 'overflow-hidden' : ''}`}>
            <div className="fixed z-[-100] bg-[radial-gradient(ellipse_90%_35%_at_bottom_center,var(--color-lime-900)_5%,#111111_50%)] blur-sm inset-0 min-h-screen"></div>
            
            <NavBar />
            
            {!applicationsLoaded ? (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse">
                    <EllipsisHorizontalIcon className="h-8" />
                </div>
            ) : (
                <div className="mx-auto py-20 md:max-w-[60vw]">
                    <div className="flex justify-between px-3 md:px-0 mb-16">
                        <h1 className="text-3xl">My Applications</h1>
                        <button className="flex items-center justify-center px-4 py-2 rounded-md text-lime-300 border border-lime-300
                                hover:bg-lime-300 hover:text-gray-800 hover:shadow-lg hover:shadow-lime-300/50 hover:cursor-pointer
                                duration-300"
                            onClick={() => setNewModalIsOpen(true)}
                        >
                            <PlusIcon className="h-5" />
                            <span className="leading-none">Job</span>
                        </button>

                        <NewJobModal 
                            isOpen={newModalIsOpen} 
                            setIsOpen={setNewModalIsOpen}
                        />
                    </div>
                    
                    {(applicationsLoaded && applications.length === 0) ? (
                        <div>
                            <p className="text-gray-500 text-center">You don't have any applications. Add an application now to get started!</p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-12 px-3 py-1 text-gray-900 bg-gray-300">
                                <p className="col-span-6">Title</p>
                                <p className="col-span-3">Company</p>
                                <p className="hidden md:block col-span-1 justify-self-center">Board</p>
                                <p className="col-span-1 justify-self-end">Date</p>
                                <p className="col-span-1 justify-self-end">Status</p>
                            </div>

                            <div className="divide-y divide-gray-400/50">
                                {applications?.map((app: any) => (
                                    <JobCard
                                        id={app.id}
                                        board={app.jobBoard}
                                        url={app.jobURL}
                                        title={app.title}
                                        company={app.company}
                                        companyURL={app.companyURL}
                                        desc={app.description}
                                        date={app.date}
                                        status={app.status}
                                        key={app.id}
                                        setCardIsOpen={setJobCardIsOpen}
                                    />
                                ))}
                            </div>  
                        </>
                    )}   
                </div>
            )}
        </div>
    )
}

export default DashboardPage;
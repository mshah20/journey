import NavBar from "../components/NavBar";
import { PlusIcon } from "@heroicons/react/24/outline";
import NewJobModal from "../components/Dashboard/NewJobModal";
import { useState, useEffect } from 'react'
import JobCard from "../components/Dashboard/JobCard";
import { useNavigate } from "react-router";
import axios from "axios";
import { useApplications } from "../context/ApplicationsContext";

const DashboardPage = () => {
    const navigate = useNavigate()
    const [newModalIsOpen, setNewModalIsOpen] = useState<boolean>(false)
    const [jobCardIsOpen, setJobCardIsOpen] = useState<boolean>(false)
    // const [applications, setApplications] = useState<any>([])
    const idToken = localStorage.getItem("idToken")
    const { applications, setApplications } = useApplications()
    // const uid = localStorage.getItem("uid");
    // const idToken = await auth.currentUser.getIdToken(true);
    

    const fetchApplications = async () => {
        try {
            const { data } = await axios.get("http://localhost:3000/jobs", {
                headers: {
                    Authorization: `Bearer ${idToken}`
                }
            });

            return data.jobs
        } catch (error: any) {
            // console.log("FE ERROR =", error)
            console.error(error);
            
            if (error.status == 401) {
                navigate('/login')
            }
        } 
    }

    const loadApps = async () => {
        const apps = await fetchApplications()
        console.log("fe: apps =", apps)
        setApplications(apps)
    }   

    useEffect(() => {  
        if (!idToken) {
            navigate('/login');
        }

        if (applications.length === 0) {
            loadApps()
        }
    }, [idToken])

    return (
        <div className={`h-screen ${(newModalIsOpen || jobCardIsOpen) ? 'overflow-hidden' : ''}`}>
            <div className="fixed z-[-100] bg-[radial-gradient(ellipse_90%_35%_at_bottom_center,var(--color-lime-900)_5%,#111111_50%)] blur-sm inset-0 min-h-screen"></div>
            
            <NavBar />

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
                        onJobAdded={loadApps}
                    />
                </div>
                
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
                            onJobChanged={loadApps}
                        />
                    ))}
                </div>
                
            </div>
        </div>
    )
}

export default DashboardPage;
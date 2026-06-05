import NavBar from "../components/NavBar";
import { PlusIcon } from "@heroicons/react/24/outline";
import NewJobModal from "../components/Dashboard/NewJobModal";
import { useState, useEffect } from 'react'
import JobCard from "../components/Dashboard/JobCard";
import axios from "axios";

const DashboardPage = () => {
    const [newModalIsOpen, setNewModalIsOpen] = useState<boolean>(false)
    const [applications, setApplications] = useState<any>([])

    const fetchApplications = async () => {
        try {
            const { data } = await axios.get("http://localhost:3000/applications")
            return data
        } catch (error) {
            console.error(error);
            // throw error
        } 
    }

    useEffect(() => {
        const loadApps = async () => {
            const apps = await fetchApplications()
            console.log(apps)
            setApplications(apps)
        }        
        
        loadApps()
    }, [])

    return (
        <>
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

                    <NewJobModal isOpen={newModalIsOpen} setIsOpen={setNewModalIsOpen} />
                </div>
                
                <div className="grid grid-cols-12 px-3 py-1 text-gray-900 bg-gray-300">
                    <p className="col-span-6">Title</p>
                    <p className="col-span-3">Company</p>
                    <p className="hidden md:block col-span-1 justify-self-center">Board</p>
                    <p className="col-span-1 justify-self-end">Date</p>
                    <p className="col-span-1 justify-self-end">Status</p>
                </div>

                <div className="divide-y divide-gray-400/50">
                    {applications?.map((app: any, index: number) => (
                        <JobCard 
                            board={app.board}
                            url={app.url}
                            title={app.title}
                            company={app.company}
                            companyURL={app.companyURL}
                            desc={app.desc}
                            date={app.date}
                            status={app.status}
                            key={index}
                        />
                    ))}
                    {/* <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard />
                    <JobCard /> */}
                </div>
                
            </div>
        </>
    )
}

export default DashboardPage;
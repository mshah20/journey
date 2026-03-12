import NavBar from "../components/NavBar";
import { PlusIcon } from "@heroicons/react/24/outline";
import NewJobModal from "../components/Dashboard/NewJobModal";
import { useState } from 'react'

const DashboardPage = () => {
    const [newModalIsOpen, setNewModalIsOpen] = useState<boolean>(false)

    return (
        <>
            <NavBar />

            <div className="mx-auto mt-20 md:max-w-[60vw]">
                <div className="flex justify-between mb-16">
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
                
                <div className="w-full h-40 mb-6 rounded-xl border border-lime-300"></div>
                <div className="w-full h-40 mb-6 rounded-xl border border-lime-300"></div>
                <div className="w-full h-40 mb-6 rounded-xl border border-lime-300"></div>
            </div>
        </>
    )
}

export default DashboardPage;
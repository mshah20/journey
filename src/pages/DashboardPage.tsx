import NavBar from "../components/NavBar";
import { PlusIcon, EllipsisHorizontalIcon } from "@heroicons/react/24/outline";
import NewJobModal from "../components/Dashboard/NewJobModal";
import { useState, useEffect, useRef, useCallback } from 'react'
import JobCard from "../components/Dashboard/JobCard";
import { useNavigate } from "react-router";
import { useApplications } from "../context/ApplicationsContext";
import axios from "axios";

const DashboardPage = () => {
    const navigate = useNavigate()
    const [newModalIsOpen, setNewModalIsOpen] = useState<boolean>(false)
    const [jobCardIsOpen, setJobCardIsOpen] = useState<boolean>(false)
    const [initialLoadError, setInitialLoadError] = useState("")
    const [loadMoreError, setLoadMoreError] = useState("")
    const bottomSentinelRef = useRef<HTMLDivElement>(null)
    const idToken = localStorage.getItem("idToken")
    const {
        dashboardApplications,
        dashboardApplicationsLoaded,
        hasMoreDashboardApplications,
        isLoadingMoreDashboardApplications,
        loadDashboardApps,
        loadMoreDashboardApps
    } = useApplications()

    const getErrorMessage = (error: unknown, fallback: string) => (
        axios.isAxiosError(error) && typeof error.response?.data?.message === "string"
            ? error.response.data.message
            : fallback
    )

    const handleLoadMore = useCallback(async () => {
        setLoadMoreError("")
        try {
            await loadMoreDashboardApps()
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                navigate('/login')
                return
            }
            setLoadMoreError(getErrorMessage(error, "Unable to load more applications. Please try again."))
        }
    }, [loadMoreDashboardApps, navigate])

    useEffect(() => {  
        if (!idToken) {
            navigate('/login');
            return
        }

        if (!dashboardApplicationsLoaded) {
            loadDashboardApps().catch((error: unknown) => {
                if (axios.isAxiosError(error) && error.response?.status === 401) {
                    navigate('/login')
                    return
                }
                setInitialLoadError(getErrorMessage(error, "Unable to load applications. Please try again."))
            })
        }
    }, [idToken, dashboardApplicationsLoaded, loadDashboardApps, navigate])

    useEffect(() => {
        const sentinel = bottomSentinelRef.current
        if (!dashboardApplicationsLoaded || !hasMoreDashboardApplications || !sentinel) {
            return
        }

        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                void handleLoadMore()
            }
        })

        observer.observe(sentinel)
        return () => observer.disconnect()
    }, [dashboardApplicationsLoaded, hasMoreDashboardApplications, handleLoadMore])

    return (
        <div className={`h-screen ${(newModalIsOpen || jobCardIsOpen) ? 'overflow-hidden' : ''}`}>
            <div className="fixed z-[-100] bg-[radial-gradient(ellipse_90%_35%_at_bottom_center,var(--color-lime-900)_5%,#111111_50%)] blur-sm inset-0 min-h-screen"></div>
            
            <NavBar />
            
            {!dashboardApplicationsLoaded ? (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse">
                    {initialLoadError ? (
                        <div className="text-center" role="alert">
                            <p>{initialLoadError}</p>
                            <button
                                className="mt-2 text-lime-300 hover:underline"
                                onClick={() => {
                                    setInitialLoadError("")
                                    loadDashboardApps(true).catch((error: unknown) => {
                                        setInitialLoadError(getErrorMessage(error, "Unable to load applications. Please try again."))
                                    })
                                }}
                            >
                                Try again
                            </button>
                        </div>
                    ) : (
                        <EllipsisHorizontalIcon className="h-8" />
                    )}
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
                    
                    {(dashboardApplicationsLoaded && dashboardApplications.length === 0) ? (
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
                                {dashboardApplications.map((app) => (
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

                    {hasMoreDashboardApplications && (
                        <div ref={bottomSentinelRef} className="h-2" aria-hidden="true" />
                    )}

                    {isLoadingMoreDashboardApplications && (
                        <div className="flex items-center justify-center gap-2 py-6 animate-pulse" role="status">
                            <EllipsisHorizontalIcon className="h-8" />
                            <span>Loading more applications...</span>
                        </div>
                    )}

                    {loadMoreError && (
                        <div className="py-4 text-center" role="alert">
                            <p>{loadMoreError}</p>
                            <button
                                className="mt-2 text-lime-300 hover:underline"
                                onClick={() => void handleLoadMore()}
                            >
                                Try again
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default DashboardPage;
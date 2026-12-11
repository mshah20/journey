import { useState } from 'react'
import JobModal from './JobModal';
import type { ApplicationStatus } from "../../types/DashboardPage";

type Props = {
    id: string;
    board: string;
    url: string;
    title: string;
    company: string;
    companyURL: string;
    desc: string;
    date: string;
    status: ApplicationStatus;
    setCardIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const JobCard = (props: Props) => {
    const [jobModalIsOpen, setJobModalIsOpen] = useState<boolean>(false)

    const statusColors: Record<ApplicationStatus, string> = {
        "applied": "bg-amber-300",
        "rejected": "bg-gray-400",
        "offered": "bg-blue-400",
        "accepted": "bg-green-400",
    }

    const timeAgo = (fromDate: string) => {
        const from = new Date(fromDate);
        const to = new Date();                   

        const msPerDay = 1000 * 60 * 60 * 24;
        const days = Math.floor((to.getTime() - from.getTime()) / msPerDay);

        if (days < 30) {
            return `${days}d`;
        }

        const months = Math.floor(days / 30);
        return `${months}m`;
    }

    return (
        <>
            <JobModal 
                isOpen={jobModalIsOpen} 
                setIsOpen={setJobModalIsOpen} 
                id={props.id}
                jobBoard={props.board}
                jobUrl={props.url}
                jobTitle={props.title}
                jobCompany={props.company}
                jobCompanyURL={props.companyURL}
                jobDesc={props.desc}
                jobDate={props.date}
                jobStatus={props.status}
                setCardIsOpen={props.setCardIsOpen}
            />

            <div className="grid grid-cols-12 p-3 items-center cursor-pointer 
                    hover:bg-linear-to-r/hsl from-slate-900 to-emerald-950"
                onClick={() => {setJobModalIsOpen(true); props.setCardIsOpen(true)}}
            >                            
                <p className="col-span-6 pr-3 truncate"
                    title={props.title}
                >
                    {props.title}
                </p>
                <p className="col-span-3 pr-3 truncate"
                    title={props.company}
                >
                    {props.company}
                </p>

                <div className="hidden md:block col-span-1 justify-self-center">
                    {props.board === "linkedin" ? 
                        <svg                
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 48 48"
                            role="img"
                            aria-label="LinkedIn logo"
                            >
                            <title>LinkedIn</title>
                            <rect width="48" height="48" fill="#0A66C2" rx="8" />
                            <path
                                // fill="#FFFFFF"
                                d="M14.06 19.2H18.1V34H14.06V19.2ZM16.08 14C14.78 14 13.8 14.98 13.8 16.22C13.8 17.44 14.76 18.44 16.04 18.44H16.06C17.38 18.44 18.34 17.44 18.34 16.22C18.32 14.98 17.38 14 16.08 14ZM20.72 19.2H24.56V21.08H24.62C25.16 20.06 26.48 18.98 28.46 18.98C32.06 18.98 32.8 21.34 32.8 24.46V34H28.76V25.46C28.76 23.7 28.72 21.44 26.38 21.44C24.02 21.44 23.66 23.38 23.66 25.34V34H19.62V19.2H20.72Z"
                            />
                        </svg>
                        :
                        <p>Other</p>
                    }
                </div>
            
                <div className="cols-span-1 justify-self-end" title={props.date}>{timeAgo(props.date)}</div>

                <div title={props.status.charAt(0).toUpperCase() + props.status.slice(1)}
                    className={`cols-span-1 justify-self-end w-3 h-3 rounded-full ${statusColors[props.status]}`} 
                />
            </div>
        </>        
    )
}

export default JobCard;
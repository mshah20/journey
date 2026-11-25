import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import NavBar from "../components/NavBar";
import { PieChart, Pie, 
    Cell,
    ResponsiveContainer, 
    type PieLabelRenderProps,
} from "recharts";
import CustomPie from "../components/StatsPage/CustomPie";
import { useApplications } from "../context/ApplicationsContext";
import { EllipsisHorizontalIcon } from "@heroicons/react/24/outline";
import axios from "axios";

const renderLabel = (props: PieLabelRenderProps) => {
    const {
        cx = 0,
        cy = 0,
        midAngle = 0,
        outerRadius = 0,
        name,
        value,
    } = props;
    
    const RADIAN = Math.PI / 180;

    const labelRadius = outerRadius + 30;

    const x = cx + labelRadius * Math.cos(-midAngle * RADIAN);
    const y = cy + labelRadius * Math.sin(-midAngle * RADIAN);
  
    return (
        <text
            x={x}
            y={y}
            fill="#fff"
            textAnchor={x > cx ? "start" : "end"}
            dominantBaseline="central"
            fontSize={12}
        >
            {`${name}: ${value}`}
        </text>
    )
}

const StatsPage = () => {
    const { idToken } = useAuth();
    const navigate = useNavigate();
    const { applicationStats, applicationStatsLoaded, loadApplicationStats } = useApplications()
    const [statsError, setStatsError] = useState("")
    const stats = applicationStats ?? {
        total: 0,
        applied: 0,
        rejected: 0,
        offered: 0,
        accepted: 0
    }
    const data = [
        { name: "Applied", value: stats.applied },
        { name: "Rejected", value: stats.rejected },
        { name: "Offered", value: stats.offered },
        { name: "Accepted", value: stats.accepted }
    ]

    const COLORS = ["#ffd230", "#99a1af", "#51a2ff", "#05df72"]

    const handleStatsLoadError = useCallback((error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            navigate('/login')
            return
        }

        const message = axios.isAxiosError(error) && typeof error.response?.data?.message === "string"
            ? error.response.data.message
            : "Unable to load statistics. Please try again."
        setStatsError(message)
    }, [navigate])

    useEffect(() => {  
        if (!idToken) {
            navigate('/login');
            return
        }

        if (!applicationStatsLoaded) {
            void loadApplicationStats().catch(handleStatsLoadError)
        }
    }, [idToken, applicationStatsLoaded, loadApplicationStats, handleStatsLoadError, navigate])

    const retryLoadStats = () => {
        setStatsError("")
        void loadApplicationStats().catch(handleStatsLoadError)
    }

    return (
        <div className="">
            <div className="fixed z-[-100] bg-[radial-gradient(ellipse_90%_35%_at_bottom_center,var(--color-lime-900)_5%,#111111_50%)] blur-sm inset-0 min-h-screen"></div>

            <NavBar />

            {!applicationStatsLoaded ? (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                    {statsError ? (
                        <div role="alert">
                            <p>{statsError}</p>
                            <button
                                className="mt-2 text-lime-300 hover:underline"
                                onClick={retryLoadStats}
                            >
                                Try again
                            </button>
                        </div>
                    ) : (
                        <div className="animate-pulse">
                            <EllipsisHorizontalIcon className="h-8" />
                        </div>
                    )}
                </div>
            ) : (
                <div className="mx-auto py-20 md:max-w-[60vw]">
                    <h1 className="text-3xl">Statistics</h1>

                    <div className="flex items-center justify-center pr-12">
                        <ResponsiveContainer width="100%" height={350}>
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={120}
                                    label={renderLabel}
                                    dataKey="value"
                                    shape={CustomPie}
                                >
                                    {data.map((_, index) => (
                                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>

                        <div className="bg-carbon/60 p-4 h-fit min-w-fit w-56 grid grid-cols-3 gap-x-5 gap-y-2 rounded-xl border border-gray-600/50">                    
                            <p className="text-right col-span-2">Total: </p>
                            <p className="col-span-1">{stats.total}</p>
                            
                            <p className="text-right col-span-2">Applied: </p>
                            <p className="col-span-1">{data[0].value}</p>

                            <p className="text-right col-span-2">Rejected: </p>
                            <p className="col-span-1">{data[1].value}</p>

                            <p className="text-right col-span-2">Offered:</p>
                            <p className="col-span-1">{data[2].value}</p>

                            <p className="text-right col-span-2">Accepted:</p>
                            <p className="col-span-1">{data[3].value}</p>
                        </div>
                    </div>
                </div>  
            )}

        </div>
    )
}
 
export default StatsPage;
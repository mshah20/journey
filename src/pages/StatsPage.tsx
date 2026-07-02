import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import NavBar from "../components/NavBar";
import { PieChart, Pie, 
    Cell,
    ResponsiveContainer, 
    type PieLabelRenderProps,
    // useActiveTooltipDataPoints,
    // useIsTooltipActive
} from "recharts";
import CustomPie from "../components/StatsPage/CustomPie";
import { useApplications } from "../context/ApplicationsContext";

type ApplicationStatus = "applied" | "rejected" | "offered" | "accepted"
type Application = {
    status: ApplicationStatus
}

// const renderHoverLabel = (props: PieLabelRenderProps) => {
//     const activePoints = useActiveTooltipDataPoints();
//     const isTooltipActive = useIsTooltipActive();
//     const {
//         cx = 0,
//         cy = 0,
//         midAngle = 0,
//         outerRadius = 0,
//         name,
//         value,
//         payload,
//     } = props;
  
//     // Only show label if THIS slice is hovered
//     const isThisSliceActive =
//       isTooltipActive && payload === activePoints?.[0];
  
//     if (!isThisSliceActive) return null;
  
//     // Label positioning math
//     const RADIAN = Math.PI / 180;

//     const labelRadius = outerRadius + 30;

//     const x = cx + labelRadius * Math.cos(-midAngle * RADIAN);
//     const y = cy + labelRadius * Math.sin(-midAngle * RADIAN);

//     return (
//         <text
//             x={x}
//             y={y}
//             fill="#fff"
//             textAnchor={x > cx ? "start" : "end"}
//             dominantBaseline="central"
//             fontSize={12}
//         >
//             {`${name}: ${value}`}
//         </text>
//     )
// }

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

const countApplicationStatus = (apps: Application[]) => {
    const counts: Record<ApplicationStatus, number> = { 
        applied: 0, 
        rejected: 0, 
        offered: 0, 
        accepted: 0 
    }

    apps.forEach(app => {
        counts[app.status]++
    })

    return counts
}

const StatsPage = () => {
    const idToken = localStorage.getItem("idToken");
    const navigate = useNavigate();
    const { applications } = useApplications()
    const [data, setData] = useState<any[]>([
        { name: "Applied", value: 0 },
        { name: "Rejected", value: 0 },
        { name: "Offered", value: 0 },
        { name: "Accepted", value: 0 },
    ])

    const COLORS = ["#ffd230", "#99a1af", "#51a2ff", "#05df72"]

    useEffect(() => {  
        if (!idToken) {
            navigate('/login');
        }
    
        const count = countApplicationStatus(applications)
        
        setData([
            { name: "Applied", value: count.applied },
            { name: "Rejected", value: count.rejected },
            { name: "Offered", value: count.offered },
            { name: "Accepted", value: count.accepted },
        ])
    }, [idToken])

    return (
        <div className="">
            <div className="fixed z-[-100] bg-[radial-gradient(ellipse_90%_35%_at_bottom_center,var(--color-lime-900)_5%,#111111_50%)] blur-sm inset-0 min-h-screen"></div>

            <NavBar />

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
                        <p className="col-span-1">{applications.length}</p>
                        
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
        </div>
    )
}
 
export default StatsPage;
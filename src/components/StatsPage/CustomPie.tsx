import { Sector, type PieSectorShapeProps, useActiveTooltipDataPoints, useIsTooltipActive } from "recharts";

const COLORS = ["#ffd230", "#99a1af", "#51a2ff", "#05df72"]

const CustomPie = (props: PieSectorShapeProps) => {
  const activePoints = useActiveTooltipDataPoints();
  const isTooltipActive = useIsTooltipActive();

  const isThisSliceActive =
    isTooltipActive && props.payload === activePoints?.[0];

  const fillOpacity = isTooltipActive && !isThisSliceActive ? 0.5 : 1;

  return (
    <Sector
      {...props}
      fill={COLORS[props.index % COLORS.length]}
      fillOpacity={fillOpacity}
      style={{ transition: "fill-opacity 0.3s ease" }}
    />
  )
}

export default CustomPie;
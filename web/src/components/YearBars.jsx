import { Bar, BarChart, CartesianGrid, Rectangle, Tooltip, XAxis, YAxis } from "recharts";
import { useAmount, useNumber, useT } from "../i18n/language.jsx";
import ChartTooltip from "./ChartTooltip.jsx";

const TICK = { fontSize: 12, fill: "var(--color-muted)" };

/**
 * Bar chart with one bar per year. The bar of the open year is darker, and the bars of
 * "unreliableYears" are dashed. A click on a year opens it.
 */
export default function YearBars({
  title,
  unit,
  color,
  years,
  values,
  year,
  onPickYear,
  unreliableYears = [],
  height = 130,
}) {
  const t = useT();
  const formatNumber = useNumber();
  const formatAmount = useAmount();
  const items = years.map((item, index) => ({ year: item, value: values[index] }));

  /** Draws one bar: solid, light or dashed. */
  function renderBar({ x, y, width, height: barHeight, payload }) {
    const isUnreliable = unreliableYears.includes(payload.year);
    return (
      <Rectangle
        x={x}
        y={y}
        width={width}
        height={barHeight}
        radius={[3, 3, 0, 0]}
        fill={isUnreliable ? "white" : color}
        stroke={isUnreliable ? color : "none"}
        strokeWidth={payload.year === year ? 2 : 1.3}
        strokeDasharray="3 2.5"
        opacity={payload.year === year || isUnreliable ? 1 : 0.45}
      />
    );
  }

  /** Box with the figure of the year under the pointer. */
  function renderTooltip({ active, payload }) {
    if (!active || payload.length === 0) return null;
    const item = payload[0].payload;
    const amount = formatAmount(item.value, unit);
    const note = unreliableYears.includes(item.year) && t("value.unreliable");
    return <ChartTooltip year={item.year} rows={[{ label: title, amount, color, note }]} />;
  }

  return (
    <figure>
      <figcaption className="text-xs text-muted">
        {title} ({unit})
      </figcaption>
      <BarChart
        responsive
        data={items}
        margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
        style={{ width: "100%", height }}
        className="cursor-pointer"
        aria-label={t("charts.barsLabel", {
          title,
          unit,
          firstYear: years[0],
          lastYear: years.at(-1),
        })}
        onClick={(state) => state.activeLabel && onPickYear(Number(state.activeLabel))}
      >
        <CartesianGrid vertical={false} stroke="var(--color-line)" />
        <XAxis dataKey="year" interval={0} tick={TICK} tickLine={false} axisLine={false} height={20} />
        <YAxis
          width={44}
          tickCount={3}
          tick={TICK}
          tickFormatter={formatNumber}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip content={renderTooltip} cursor={{ fill: "var(--color-hover)" }} />
        <Bar dataKey="value" maxBarSize={22} shape={renderBar} isAnimationActive={false} />
      </BarChart>
    </figure>
  );
}

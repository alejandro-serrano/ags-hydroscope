import { Fragment } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, Tooltip, XAxis, YAxis } from "recharts";
import { useAmount, useT } from "../i18n/language.jsx";
import ChartTooltip from "./ChartTooltip.jsx";

const TICK = { fontSize: 12, fill: "var(--color-muted)" };
const LINE_STYLE = { strokeWidth: 2, strokeLinecap: "round", dot: false, isAnimationActive: false };

/**
 * Lines with different units on one scale: each figure is divided by the one of "baseYear", which
 * is 100. "lines" is a list of { key, label, unit, color, values, unreliableYears }; the first one
 * is drawn on top. A line is dotted next to its unreliable years. A click on a year opens it.
 */
export default function TrendLines({ lines, years, year, baseYear, onPickYear }) {
  const t = useT();
  const formatAmount = useAmount();
  const baseIndex = years.indexOf(baseYear);

  // One item per year. "water_ha" has every year and "water_ha_solid" only the reliable ones.
  const items = years.map((itemYear, index) => {
    const item = { year: itemYear };
    for (const line of lines) {
      const value = (line.values[index] / line.values[baseIndex]) * 100;
      const isReliable = !line.unreliableYears.includes(itemYear);
      item[line.key] = value;
      item[`${line.key}_solid`] = isReliable ? value : null;
    }
    return item;
  });

  /** Box with the real figures of the year under the pointer. */
  function renderTooltip({ active, label }) {
    if (!active) return null;
    const index = years.indexOf(Number(label));
    const rows = lines.map((line) => ({
      label: line.label,
      amount: formatAmount(line.values[index], line.unit),
      color: line.color,
      note: line.unreliableYears.includes(Number(label)) && t("value.unreliable"),
    }));
    return <ChartTooltip year={label} rows={rows} />;
  }

  return (
    <LineChart
      responsive
      data={items}
      margin={{ top: 8, right: 14, bottom: 0, left: 0 }}
      style={{ width: "100%", height: 196 }}
      className="cursor-pointer"
      aria-label={t("charts.linesLabel", { firstYear: years[0], lastYear: years.at(-1) })}
      onClick={(state) => state.activeLabel && onPickYear(Number(state.activeLabel))}
    >
      <CartesianGrid vertical={false} stroke="var(--color-line)" />
      <XAxis
        dataKey="year"
        interval={0}
        padding={{ left: 14 }}
        tick={TICK}
        tickLine={false}
        axisLine={false}
        height={20}
      />
      <YAxis width={32} tick={TICK} tickLine={false} axisLine={false} />
      <Tooltip content={renderTooltip} cursor={{ stroke: "var(--color-line)" }} />
      <ReferenceLine y={100} stroke="var(--color-control)" />
      <ReferenceLine x={year} stroke="var(--color-control)" />
      {lines.toReversed().map((line) => (
        <Fragment key={line.key}>
          {line.unreliableYears.length > 0 && (
            <Line {...LINE_STYLE} dataKey={line.key} stroke={line.color} strokeDasharray="2 5" />
          )}
          <Line {...LINE_STYLE} dataKey={`${line.key}_solid`} stroke={line.color} />
        </Fragment>
      ))}
    </LineChart>
  );
}

import { useState } from "react";
import { loadData } from "../data.js";
import { useT } from "../i18n/language.jsx";
import { INDICATORS } from "../indicators.js";
import TrendLines from "./TrendLines.jsx";

export default {
  title: "Charts/TrendLines",
  component: TrendLines,
  loaders: [loadData],
  render: (args, { loaded }) => <Example {...args} data={loaded} />,
};

/** Working chart with every indicator of the whole state. */
function Example({ data, unreliableYears }) {
  const t = useT();
  const [year, setYear] = useState(data.years.at(-1));
  const lines = INDICATORS.map((indicator) => ({
    ...indicator,
    label: t(`indicator.${indicator.key}`),
    values: data.stateSeries[indicator.key],
    unreliableYears: indicator.key === "water_ha" ? unreliableYears : [],
  }));
  return (
    <TrendLines lines={lines} years={data.years} year={year} baseYear={2018} onPickYear={setYear} />
  );
}

export const OneUnreliableYear = { args: { unreliableYears: [2017] } };
export const SeveralUnreliableYears = { args: { unreliableYears: [2017, 2018, 2026] } };

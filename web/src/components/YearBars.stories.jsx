import { useState } from "react";
import { loadData } from "../data.js";
import { useT } from "../i18n/language.jsx";
import YearBars from "./YearBars.jsx";

export default {
  title: "Charts/YearBars",
  component: YearBars,
  loaders: [loadData],
  render: (args, { loaded }) => <Example {...args} data={loaded} />,
};

/** Working chart with one series of the whole state. */
function Example({ data, seriesKey, ...args }) {
  const t = useT();
  const [year, setYear] = useState(data.years.at(-1));
  return (
    <YearBars
      {...args}
      title={t(`indicator.${seriesKey}`)}
      years={data.years}
      values={data.stateSeries[seriesKey]}
      year={year}
      onPickYear={setYear}
    />
  );
}

export const Water = {
  args: { seriesKey: "water_ha", unit: "ha", color: "var(--color-water)", unreliableYears: [2017] },
};
export const Rainfall = { args: { seriesKey: "rain_mm", unit: "mm", color: "var(--color-rain)" } };
export const UrbanOnCropland = {
  args: { seriesKey: "urban_on_crops_ha", unit: "ha", color: "var(--color-warning)" },
};

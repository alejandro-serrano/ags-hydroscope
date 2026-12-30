import { loadData } from "../data.js";
import { useAmount, useT } from "../i18n/language.jsx";
import ChartTooltip from "./ChartTooltip.jsx";

export default {
  title: "Charts/ChartTooltip",
  component: ChartTooltip,
  loaders: [loadData],
  render: (args, { loaded }) => <Example data={loaded} />,
};

/** Water and rainfall of the state in the first year, which is not reliable. */
function Example({ data }) {
  const t = useT();
  const formatAmount = useAmount();
  const { water_ha: water, rain_mm: rain } = data.stateSeries;
  const rows = [
    {
      label: t("indicator.water_ha"),
      amount: formatAmount(water[0], "ha"),
      color: "var(--color-water)",
      note: t("value.unreliable"),
    },
    { label: t("indicator.rain_mm"), amount: formatAmount(rain[0], "mm"), color: "var(--color-rain)" },
  ];
  return (
    <div className="w-fit">
      <ChartTooltip year={data.years[0]} rows={rows} />
    </div>
  );
}

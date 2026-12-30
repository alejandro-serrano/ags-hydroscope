import { loadData } from "../data.js";
import { useAmount, useT } from "../i18n/language.jsx";
import KeyFigure from "./KeyFigure.jsx";

export default {
  title: "Cards/KeyFigure",
  component: KeyFigure,
  loaders: [loadData],
  render: (args, { loaded }) => <Example data={loaded} />,
};

/** Water of the whole state in the last year. */
function Example({ data }) {
  const t = useT();
  const formatAmount = useAmount();
  return (
    <KeyFigure
      label={t("charts.waterIn", { year: data.years.at(-1) })}
      amount={formatAmount(data.stateSeries.water_ha.at(-1), "ha")}
    />
  );
}

export const Default = {};

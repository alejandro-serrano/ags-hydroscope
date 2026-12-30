import { loadData } from "../data.js";
import { useAmount, useT } from "../i18n/language.jsx";
import { INDICATORS } from "../indicators.js";
import IndicatorList from "./IndicatorList.jsx";

export default {
  title: "Cards/IndicatorList",
  component: IndicatorList,
  loaders: [loadData],
  render: (args, { loaded }) => <Example data={loaded} />,
};

/** Every indicator of the whole state in the last year. */
function Example({ data }) {
  const t = useT();
  const formatAmount = useAmount();
  const items = INDICATORS.map((indicator) => ({
    label: t(`indicator.${indicator.key}`),
    color: indicator.color,
    amount: formatAmount(data.stateSeries[indicator.key].at(-1), indicator.unit),
  }));
  return <IndicatorList items={items} />;
}

export const Default = {};

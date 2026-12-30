import { loadData } from "../data.js";
import { useT } from "../i18n/language.jsx";
import { INDICATORS } from "../indicators.js";
import YearTable from "./YearTable.jsx";

export default {
  title: "Cards/YearTable",
  component: YearTable,
  loaders: [loadData],
  render: (args, { loaded }) => <Example {...args} data={loaded} />,
};

/** Table of one place. */
function Example({ data, placeName, withoutIndustry }) {
  const t = useT();
  const place = data.places.find((item) => item.name === placeName);
  const columns = INDICATORS.map((indicator) => ({
    label: t(`indicator.${indicator.key}`),
    unit: indicator.unit,
    values: place.series[indicator.key],
    emptyText: withoutIndustry && indicator.key === "industrial_ha" ? t("value.noIndustryShort") : null,
  }));
  return <YearTable label={placeName} years={data.years} year={data.years.at(-1)} columns={columns} />;
}

export const Default = { args: { placeName: "Aguascalientes" } };
export const WithoutIndustry = { args: { placeName: "Cosío", withoutIndustry: true } };

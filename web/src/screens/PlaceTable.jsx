import WaterNotes from "../components/WaterNotes.jsx";
import YearTable from "../components/YearTable.jsx";
import { useT } from "../i18n/language.jsx";
import { hasNoIndustry, INDICATORS } from "../indicators.js";
import { waterNotes } from "../places.js";

/** Every figure of a place, year by year. A dam only has water and the rainfall of its municipality. */
export default function PlaceTable({ place, years, year }) {
  const t = useT();
  const { series } = place;
  const columns = INDICATORS.filter((indicator) => series[indicator.key]).map((indicator) => ({
    label: t(`indicator.${indicator.key}`),
    unit: indicator.unit,
    values: series[indicator.key],
    emptyText:
      indicator.key === "industrial_ha" && hasNoIndustry(series) ? t("value.noIndustryShort") : null,
  }));
  return (
    <div className="flex flex-col gap-3">
      <YearTable label={place.name} years={years} year={year} columns={columns} />
      <p className="text-note text-muted">{t("charts.periods")}</p>
      <WaterNotes notes={waterNotes(place, years)} />
    </div>
  );
}

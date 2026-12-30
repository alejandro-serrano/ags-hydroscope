import IndicatorList from "../components/IndicatorList.jsx";
import TrendLines from "../components/TrendLines.jsx";
import WaterNotes from "../components/WaterNotes.jsx";
import YearBars from "../components/YearBars.jsx";
import { useAmount, useT } from "../i18n/language.jsx";
import { hasNoIndustry, INDICATORS } from "../indicators.js";
import { waterNotes } from "../places.js";
import PlaceList from "./PlaceList.jsx";

const BASE_YEAR = 2018; // the first year with enough images

/** Charts of a municipality: what changed together, urban on cropland and its dams. */
export default function MunicipalityCharts({ data, place, year, onPick, onChangeYear }) {
  const t = useT();
  const formatAmount = useAmount();
  const { places, years } = data;
  const { series } = place;
  const yearIndex = years.indexOf(year);
  const notes = waterNotes(place, years);
  const noIndustry = hasNoIndustry(series);
  const dams = places.filter((item) => item.type === "dam" && item.municipality === place.name);

  const lines = INDICATORS.map((indicator) => ({
    ...indicator,
    label: t(`indicator.${indicator.key}`),
    values: series[indicator.key],
    unreliableYears: indicator.key === "water_ha" ? notes.flatMap((note) => note.years) : [],
  }));
  const figures = lines.map((line) => ({
    label: line.label,
    color: line.color,
    amount:
      line.key === "industrial_ha" && noIndustry
        ? t("value.noIndustry")
        : formatAmount(line.values[yearIndex], line.unit),
  }));

  return (
    <div className="flex flex-col gap-3">
      <h2 className="flex items-baseline justify-between">
        {t("charts.together", { baseYear: BASE_YEAR, baseValue: 100 })}
        <span className="font-normal text-muted">{year}</span>
      </h2>
      <TrendLines
        lines={lines.filter((line) => line.key !== "industrial_ha" || !noIndustry)}
        years={years}
        year={year}
        baseYear={BASE_YEAR}
        onPickYear={onChangeYear}
      />
      <IndicatorList items={figures} />
      <p className="text-note text-muted">
        {t("charts.periods")} {t("charts.industry")} {t("charts.noCause")}
      </p>
      <WaterNotes notes={notes} />

      <section className="flex flex-col gap-2 border-t border-line pt-3">
        <h2 className="flex items-baseline justify-between">
          {t("indicator.urban_on_crops_ha")}
          <span>{formatAmount(series.urban_on_crops_ha[yearIndex], "ha")}</span>
        </h2>
        <p className="text-note text-muted">{t("charts.urbanHelp", { firstYear: years[0] })}</p>
        <YearBars
          title={t("charts.area")}
          unit="ha"
          color="var(--color-warning)"
          years={years}
          values={series.urban_on_crops_ha}
          year={year}
          onPickYear={onChangeYear}
          height={110}
        />
      </section>

      {dams.length > 0 && (
        <section className="border-t border-line pt-3">
          <h2>{t("place.damsInside")}</h2>
          <div className="-mx-5">
            <PlaceList places={dams} years={years} year={year} onPick={onPick} />
          </div>
        </section>
      )}
    </div>
  );
}

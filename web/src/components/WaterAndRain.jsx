import { useT } from "../i18n/language.jsx";
import WaterNotes from "./WaterNotes.jsx";
import YearBars from "./YearBars.jsx";

/**
 * Water and rainfall of a place, one chart above the other because their units are different.
 * "notes" is the list of waterNotes() in places.js.
 */
export default function WaterAndRain({ series, years, year, notes, onPickYear }) {
  const t = useT();
  const common = { years, year, onPickYear };
  return (
    <div className="flex flex-col gap-2">
      <YearBars
        {...common}
        title={t("indicator.water_ha")}
        unit="ha"
        color="var(--color-water)"
        values={series.water_ha}
        unreliableYears={notes.flatMap((note) => note.years)}
        height={140}
      />
      <YearBars
        {...common}
        title={t("indicator.rain_mm")}
        unit="mm"
        color="var(--color-rain)"
        values={series.rain_mm}
        height={90}
      />
      <p className="text-note text-muted">{t("charts.periods")}</p>
      <WaterNotes notes={notes} />
    </div>
  );
}

import WaterAndRain from "../components/WaterAndRain.jsx";
import { useAmount, useT } from "../i18n/language.jsx";
import { waterNotes } from "../places.js";

/** Welcome text and the figures of the whole state. The counts and years come from the data files. */
export default function HomePanel({ data, year, onExplore, onChangeYear }) {
  const t = useT();
  const formatAmount = useAmount();
  const { places, years, stateSeries } = data;
  const municipalities = places.filter((place) => place.type === "mun");
  const dams = places.filter((place) => place.type === "dam");
  const yearIndex = years.indexOf(year);
  return (
    <div className="flex flex-col gap-3.5 px-5">
      <p className="font-semibold text-muted">{t("app.name")}</p>
      <h1 className="font-display text-display text-balance">{t("home.title")}</h1>
      <p className="text-base text-pretty">
        {t("home.intro", {
          firstYear: years[0],
          lastYear: years.at(-1),
          municipalities: municipalities.length,
          dams: dams.length,
        })}
      </p>
      <button
        type="button"
        onClick={onExplore}
        className="min-h-11 self-start rounded-full bg-accent px-6 text-item font-semibold text-white hover:bg-accent-dark"
      >
        {t("home.explore")}
      </button>
      <section className="flex flex-col gap-2 border-t border-line pt-3.5">
        <h2>{t("home.state")}</h2>
        <div className="flex gap-7">
          <p>
            <span className="block text-muted">{t("charts.waterIn", { year })}</span>
            <strong className="text-lg font-semibold">
              {formatAmount(stateSeries.water_ha[yearIndex], "ha")}
            </strong>
          </p>
          <p>
            <span className="block text-muted">{t("charts.rainIn", { year })}</span>
            <strong className="text-lg font-semibold">
              {formatAmount(stateSeries.rain_mm[yearIndex], "mm")}
            </strong>
          </p>
        </div>
        <WaterAndRain
          series={stateSeries}
          years={years}
          year={year}
          notes={waterNotes(null, years)}
          onPickYear={onChangeYear}
        />
      </section>
    </div>
  );
}

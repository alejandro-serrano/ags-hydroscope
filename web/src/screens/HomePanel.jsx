import { useT } from "../i18n/language.jsx";

/** Welcome text. The counts and years come from the data files. */
export default function HomePanel({ places, years, onExplore }) {
  const t = useT();
  const municipalities = places.filter((place) => place.type === "mun");
  const dams = places.filter((place) => place.type === "dam");
  return (
    <div className="flex flex-col items-start gap-3.5 px-5">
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
        className="min-h-11 rounded-full bg-accent px-6 text-item font-semibold text-white hover:bg-accent-dark"
      >
        {t("home.explore")}
      </button>
    </div>
  );
}

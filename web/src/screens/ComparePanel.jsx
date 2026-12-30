import { useT } from "../i18n/language.jsx";

/** Comparison of two years, for the open place or for the whole state. */
export default function ComparePanel({ place }) {
  const t = useT();
  return (
    <div className="flex flex-col gap-2 px-5">
      <h1>{t("compare.title")}</h1>
      {place && <p className="font-medium">{place.name}</p>}
      <p className="text-muted">{t("app.pending")}</p>
    </div>
  );
}

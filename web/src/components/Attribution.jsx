import { useDateFormat, useT } from "../i18n/language.jsx";

/** Required credits, data version and cutoff date. "sources" is the content of sources.json. */
export default function Attribution({ sources }) {
  const t = useT();
  const formatDate = useDateFormat();
  const landUse = sources.sources.find((source) => source.name === "Dynamic World V1");
  const osm = sources.sources.find((source) => source.name === "OpenStreetMap");
  const version = { version: sources.data_version, date: formatDate(sources.cutoff_date) };
  return (
    <p className="bg-white/90 px-3 py-1 text-credits leading-snug">
      {t("attribution.sentinel")} {t("attribution.landuse", { license: landUse.license })}{" "}
      {t("attribution.rain")} {t("attribution.boundaries")} {t("attribution.osm.uses")}{" "}
      <a href={osm.id_or_url} className="text-accent-dark underline">
        {t("attribution.osm")}
      </a>
      . {t("attribution.version", version)}
    </p>
  );
}

import { useState } from "react";
import Tabs from "../components/Tabs.jsx";
import WaterNotes from "../components/WaterNotes.jsx";
import { useT } from "../i18n/language.jsx";
import { waterNotes } from "../places.js";
import PlaceList from "./PlaceList.jsx";

/** List of municipalities and dams, to open one without typing its name. */
export default function PlaceListPanel({ places, years, year, onPick }) {
  const t = useT();
  const [type, setType] = useState("mun");
  const tabs = [
    { id: "mun", label: t("places.municipalities") },
    { id: "dam", label: t("places.dams") },
  ];
  return (
    <>
      <h1 className="px-5 pb-2">{t("places.title")}</h1>
      <Tabs label={t("places.title")} tabs={tabs} active={type} onChange={setType}>
        <p className="px-5 pt-2.5 pb-1.5 text-note text-muted">
          {t("places.help", { year, firstYear: years[0], lastYear: years.at(-1) })}
        </p>
        <PlaceList
          places={places.filter((place) => place.type === type)}
          years={years}
          year={year}
          showDescription={type === "dam"}
          onPick={onPick}
        />
        <div className="px-5 pt-3">
          <WaterNotes notes={waterNotes(null, years)} />
        </div>
      </Tabs>
    </>
  );
}

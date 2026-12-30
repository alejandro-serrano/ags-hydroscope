import { useState } from "react";
import Tabs from "../components/Tabs.jsx";
import { useT } from "../i18n/language.jsx";
import { describePlace } from "../places.js";

/** List of municipalities and dams, to open one without typing its name. */
export default function PlaceListPanel({ places, onPick }) {
  const t = useT();
  const [type, setType] = useState("mun");
  const tabs = [
    { id: "mun", label: t("places.municipalities") },
    { id: "dam", label: t("places.dams") },
  ];
  const visiblePlaces = places.filter((place) => place.type === type);
  return (
    <>
      <h1 className="px-5 pb-2">{t("places.title")}</h1>
      <Tabs label={t("places.title")} tabs={tabs} active={type} onChange={setType}>
        <ul>
          {visiblePlaces.map((place) => (
            <li key={place.id} className="border-b border-line">
              <button
                type="button"
                onClick={() => onPick(place)}
                className="min-h-12 w-full px-5 py-1.5 text-left -outline-offset-2 hover:bg-hover"
              >
                <span className="block font-medium">{place.name}</span>
                {type === "dam" && (
                  <span className="block text-note text-muted">{describePlace(place, t)}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </Tabs>
    </>
  );
}

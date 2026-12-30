import { useState } from "react";
import ActionBar from "../components/ActionBar.jsx";
import Tabs from "../components/Tabs.jsx";
import { useT } from "../i18n/language.jsx";
import { describePlace } from "../places.js";
import DamCharts from "./DamCharts.jsx";
import MunicipalityCharts from "./MunicipalityCharts.jsx";
import PlaceTable from "./PlaceTable.jsx";

// Only municipalities have a summary written by Claude.
const TABS = { mun: ["charts", "table", "summary"], dam: ["charts", "table"] };

/** Card of a municipality or a dam. */
export default function PlacePanel({ data, place, year, onPick, onCompare, onClose, onChangeYear }) {
  const t = useT();
  const [active, setActive] = useState("charts");
  const tabs = TABS[place.type].map((id) => ({ id, label: t(`tabs.${id}`) }));
  const Charts = place.type === "mun" ? MunicipalityCharts : DamCharts;

  const actions = [
    { icon: "compare", label: t("nav.compare"), onClick: onCompare },
    { icon: "map", label: t("place.wholeMap"), onClick: onClose },
  ];
  if (place.type === "dam") {
    const municipality = data.places.find((item) => item.name === place.municipality);
    const onClick = () => onPick(municipality);
    actions.splice(1, 0, { icon: "pin", label: t("place.openMunicipality"), onClick });
  }

  return (
    <>
      <div className="px-5 pb-3">
        <h1>{place.name}</h1>
        <p className="text-muted">{describePlace(place, t)}</p>
      </div>
      <ActionBar actions={actions} />
      <Tabs label={t("tabs.label")} tabs={tabs} active={active} onChange={setActive}>
        <div className="px-5 pt-3">
          {active === "charts" && (
            <Charts data={data} place={place} year={year} onPick={onPick} onChangeYear={onChangeYear} />
          )}
          {active === "table" && <PlaceTable place={place} years={data.years} year={year} />}
          {active === "summary" && <p className="text-muted">{t("app.pending")}</p>}
        </div>
      </Tabs>
    </>
  );
}

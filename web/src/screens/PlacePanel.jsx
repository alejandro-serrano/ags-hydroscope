import { useState } from "react";
import Tabs from "../components/Tabs.jsx";
import { useT } from "../i18n/language.jsx";
import { describePlace } from "../places.js";

// Only municipalities have a summary written by Claude.
const TABS = { mun: ["charts", "table", "summary"], dam: ["charts", "table"] };

/** Card of a municipality or a dam. */
export default function PlacePanel({ place }) {
  const t = useT();
  const [active, setActive] = useState("charts");
  const tabs = TABS[place.type].map((id) => ({ id, label: t(`tabs.${id}`) }));
  return (
    <>
      <div className="px-5 pb-2">
        <h1>{place.name}</h1>
        <p className="text-muted">{describePlace(place, t)}</p>
      </div>
      <Tabs label={t("tabs.label")} tabs={tabs} active={active} onChange={setActive}>
        <p className="px-5 py-4 text-muted">{t("app.pending")}</p>
      </Tabs>
    </>
  );
}

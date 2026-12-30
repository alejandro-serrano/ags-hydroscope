import { useState } from "react";
import { useT } from "../i18n/language.jsx";
import Tabs from "./Tabs.jsx";

export default { title: "Structure/Tabs", component: Tabs, render: (args) => <Example {...args} /> };

/** Working tabs, at the width of the side panel. */
function Example({ ids }) {
  const t = useT();
  const [active, setActive] = useState(ids[0]);
  const tabs = ids.map((id) => ({ id, label: t(`tabs.${id}`) }));
  return (
    <div className="max-w-102">
      <Tabs label={t("tabs.label")} tabs={tabs} active={active} onChange={setActive}>
        <p className="px-5 py-4">{t(`tabs.${active}`)}</p>
      </Tabs>
    </div>
  );
}

export const Municipality = { args: { ids: ["charts", "table", "summary"] } };
export const Dam = { args: { ids: ["charts", "table"] } };

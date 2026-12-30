import { useState } from "react";
import { useT } from "../i18n/language.jsx";
import SidePanel from "./SidePanel.jsx";

export default {
  title: "Structure/SidePanel",
  component: SidePanel,
  parameters: { layout: "fullscreen" },
  render: (args) => <Example {...args} />,
};

/** Panel with sample content, next to an empty map. */
function Example({ open: initialOpen }) {
  const t = useT();
  const [open, setOpen] = useState(initialOpen);
  return (
    <div className="flex h-dvh sheet:flex-col-reverse">
      <SidePanel open={open} onToggle={() => setOpen(!open)}>
        <h1 className="px-5 text-2xl font-semibold">{t("places.title")}</h1>
      </SidePanel>
      <div className="flex-1 bg-canvas" />
    </div>
  );
}

export const Open = { args: { open: true } };
export const Closed = { args: { open: false } };

import NavRail from "./NavRail.jsx";

export default {
  title: "Structure/NavRail",
  component: NavRail,
  parameters: { layout: "fullscreen" },
  args: { onNavigate: () => {}, onLanguageChange: () => {} },
  render: (args, { globals }) => (
    <div className="flex h-dvh max-sm:items-end">
      <NavRail {...args} lang={globals.lang} />
    </div>
  ),
};

export const OnHome = { args: { view: "home" } };
export const OnMap = { args: { view: "map" } };
export const OnCompare = { args: { view: "compare" } };
export const OnAbout = { args: { view: "about" } };

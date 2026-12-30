import ActionBar from "./ActionBar.jsx";

export default { title: "Cards/ActionBar", component: ActionBar };

export const Default = {
  args: {
    actions: [
      { icon: "compare", label: "Comparar", onClick: () => {} },
      { icon: "pin", label: "Ver municipio", onClick: () => {} },
      { icon: "map", label: "Todo el mapa", onClick: () => {} },
    ],
  },
};

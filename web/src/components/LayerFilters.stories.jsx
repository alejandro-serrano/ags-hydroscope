import { useState } from "react";
import LayerFilters from "./LayerFilters.jsx";

export default {
  title: "Map/LayerFilters",
  component: LayerFilters,
  render: (args) => <Example {...args} />,
};

/** Working filters. */
function Example({ layers: initialLayers }) {
  const [layers, setLayers] = useState(initialLayers);
  return <LayerFilters layers={layers} onChange={setLayers} />;
}

export const AllVisible = {
  args: { layers: { landuse: true, water: true, municipalities: true, dams: true } },
};
export const OnlyWater = {
  args: { layers: { landuse: false, water: true, municipalities: false, dams: false } },
};

import { useState } from "react";
import { loadData, mapImageUrl } from "../data.js";
import WaterShapes from "./WaterShapes.jsx";

export default {
  title: "Charts/WaterShapes",
  component: WaterShapes,
  loaders: [loadData],
  render: (args, { loaded }) => <Example {...args} data={loaded} />,
};

/** Working drawings of one dam. */
function Example({ data, placeName }) {
  const [year, setYear] = useState(data.years.at(-1));
  const place = data.places.find((item) => item.name === placeName);
  const items = data.years.map((item) => ({
    year: item,
    imageUrl: mapImageUrl("water", item),
    label: String(item),
  }));
  return (
    <WaterShapes
      items={items}
      feature={place.feature}
      bounds={data.mapBounds}
      year={year}
      onPickYear={setYear}
    />
  );
}

export const LargeDam = { args: { placeName: "Plutarco Elías Calles" } };
export const SmallDam = { args: { placeName: "El Muerto" } };

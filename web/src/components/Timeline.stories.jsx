import { useState } from "react";
import { loadData } from "../data.js";
import { waterWarning } from "../places.js";
import Timeline from "./Timeline.jsx";

export default {
  title: "Map/Timeline",
  component: Timeline,
  loaders: [loadData],
  render: (args, { loaded }) => <Example {...args} data={loaded} />,
};

/** Working timeline with the real figures of one place. */
function Example({ data, placeName, initialYear }) {
  const [year, setYear] = useState(initialYear);
  const place = data.places.find((item) => item.name === placeName);
  const items = data.years.map((item, index) => ({
    year: item,
    water: place.series.water_ha[index],
    warning: waterWarning(place, item),
  }));
  return <Timeline items={items} year={year} placeName={placeName} onChange={setYear} />;
}

export const Default = { args: { placeName: "Plutarco Elías Calles", initialYear: 2024 } };
export const FewImages = { args: { placeName: "Plutarco Elías Calles", initialYear: 2017 } };
export const GreenCover = { args: { placeName: "Abelardo L. Rodríguez", initialYear: 2026 } };
export const YearsWithoutWater = { args: { placeName: "La Colorada", initialYear: 2025 } };

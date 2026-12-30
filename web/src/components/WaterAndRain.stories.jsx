import { useState } from "react";
import { loadData } from "../data.js";
import { waterNotes } from "../places.js";
import WaterAndRain from "./WaterAndRain.jsx";

export default {
  title: "Charts/WaterAndRain",
  component: WaterAndRain,
  loaders: [loadData],
  render: (args, { loaded }) => <Example {...args} data={loaded} />,
};

/** Working charts of one dam. */
function Example({ data, placeName }) {
  const [year, setYear] = useState(data.years.at(-1));
  const place = data.places.find((item) => item.name === placeName);
  return (
    <WaterAndRain
      series={place.series}
      years={data.years}
      year={year}
      notes={waterNotes(place, data.years)}
      onPickYear={setYear}
    />
  );
}

export const Default = { args: { placeName: "Plutarco Elías Calles" } };
export const GreenCover = { args: { placeName: "Abelardo L. Rodríguez" } };
export const YearsWithoutWater = { args: { placeName: "La Colorada" } };

import { loadData, mapImageUrl } from "../data.js";
import MapCanvas from "./MapCanvas.jsx";

const ALL_LAYERS = { landuse: true, water: true, municipalities: true, dams: true };

export default {
  title: "Map/MapCanvas",
  component: MapCanvas,
  parameters: { layout: "fullscreen" },
  loaders: [loadData],
  args: { layers: ALL_LAYERS, onPick: () => {} },
  render: ({ placeName, ...args }, { loaded: { years, places, mapBounds } }) => (
    <div className="h-dvh">
      <MapCanvas
        {...args}
        years={years}
        year={years.at(-1)}
        bounds={mapBounds}
        imageUrl={mapImageUrl}
        places={places}
        selected={places.find((place) => place.name === placeName) ?? null}
      />
    </div>
  ),
};

export const State = {};
export const Municipality = { args: { placeName: "Calvillo" } };
export const Dam = { args: { placeName: "Plutarco Elías Calles" } };
export const OnlyWater = { args: { layers: { ...ALL_LAYERS, landuse: false } } };

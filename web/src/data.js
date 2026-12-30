// Reads the files written by pipeline/. The site never computes or stores figures of its own.
import { listPlaces } from "./places.js";

const DATA_URL = import.meta.env.VITE_DATA_URL ?? `${import.meta.env.BASE_URL}data/`;

/** Downloads one JSON file of the data folder. */
async function loadJson(name) {
  const response = await fetch(DATA_URL + name);
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  return response.json();
}

/** Address of the map image of one year. "kind" is "landuse" or "water". */
export function mapImageUrl(kind, year) {
  return `${DATA_URL}maps/${kind}_${year}.png`;
}

/** Loads everything the site needs: { years, places, stateSeries, mapBounds, sources }. */
export async function loadData() {
  const [indicators, municipalities, dams, mapBounds, sources] = await Promise.all([
    loadJson("indicators.json"),
    loadJson("municipalities.geojson"),
    loadJson("dams.geojson"),
    loadJson("maps/bounds.json"),
    loadJson("sources.json"),
  ]);
  return {
    years: indicators.years,
    places: listPlaces(municipalities, dams, indicators),
    stateSeries: indicators.state,
    mapBounds,
    sources,
  };
}

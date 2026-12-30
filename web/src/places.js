// A place is a municipality or a dam: { type, id, name, municipality, feature, series }.
// "type" is "mun" or "dam", and it is also its name in the URL: ?mun=001 or ?dam=dam_01.
// "feature" is its shape in GeoJSON and "series" its yearly figures in indicators.json.
// The rainfall of a dam is the one of its municipality.
import dataNotes from "./dataNotes.json";

/** Builds the list of places from the data files. */
export function listPlaces(municipalities, dams, indicators) {
  const munNames = {};
  for (const { properties } of municipalities.features) {
    munNames[properties.mun_code] = properties.name;
  }
  const munPlaces = municipalities.features.map((feature) => ({
    type: "mun",
    id: feature.properties.mun_code,
    name: feature.properties.name,
    municipality: feature.properties.name,
    feature,
    series: indicators.municipalities[feature.properties.mun_code],
  }));
  const damPlaces = dams.features.map((feature) => ({
    type: "dam",
    id: feature.properties.id,
    name: feature.properties.name ?? feature.properties.id,
    municipality: munNames[feature.properties.mun_code],
    feature,
    series: {
      ...indicators.dams[feature.properties.id],
      rain_mm: indicators.municipalities[feature.properties.mun_code].rain_mm,
    },
  }));
  return [...munPlaces, ...damPlaces];
}

/** Lowercase text without accents, so "cosio" finds "Cosío". */
function plain(text) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Places whose name contains the text the user typed. */
export function findPlaces(places, text) {
  return places.filter((place) => plain(place.name).includes(plain(text.trim())));
}

/** Short description of a place: "Municipality", "Dam, Calvillo" or "Water body, Asientos". */
export function describePlace(place, t) {
  if (place.type === "mun") return t("place.municipality");
  const isConfirmed = !dataNotes.unconfirmedDams.includes(place.name);
  return t(isConfirmed ? "place.dam" : "place.waterBody", { municipality: place.municipality });
}

/**
 * Why the water figure of a year is not reliable, or null if it is.
 * "place" is null for the whole state. A note without a place applies everywhere.
 */
export function waterWarning(place, year) {
  const note = dataNotes.unreliableWater.find(
    (item) => item.year === year && (item.place === null || item.place === place?.name),
  );
  return note ? note.reason : null;
}

/** Unreliable years of a place, grouped by reason: [{ reason, years }]. */
export function waterNotes(place, years) {
  const notes = [];
  for (const year of years) {
    const reason = waterWarning(place, year);
    const note = notes.find((item) => item.reason === reason);
    if (note) note.years.push(year);
    else if (reason) notes.push({ reason, years: [year] });
  }
  return notes;
}

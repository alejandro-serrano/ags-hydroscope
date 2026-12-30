import { useState } from "react";
import Attribution from "../components/Attribution.jsx";
import ClassLegend from "../components/ClassLegend.jsx";
import LayerFilters from "../components/LayerFilters.jsx";
import MapCanvas from "../components/MapCanvas.jsx";
import Timeline from "../components/Timeline.jsx";
import { mapImageUrl } from "../data.js";
import { useT } from "../i18n/language.jsx";
import { waterWarning } from "../places.js";

const ALL_LAYERS = { landuse: true, water: true, municipalities: true, dams: true };

// On a small screen the legend starts folded, to leave space for the map.
const isWideScreen = window.matchMedia("(min-width: 1024px)").matches;

/** The map with its controls: layers, legend, timeline and credits. */
export default function MapArea({ data, year, place, isPanelOpen, onPickPlace, onChangeYear }) {
  const t = useT();
  const [layers, setLayers] = useState(ALL_LAYERS);
  const series = place ? place.series : data.stateSeries;
  const timelineItems = data.years.map((item, index) => ({
    year: item,
    water: series.water_ha[index],
    warning: waterWarning(place, item),
  }));
  // The search box floats over the map when the panel is closed.
  const filtersPosition = isPanelOpen ? "left-9" : "left-102";
  // On a phone there is only space for the filters and the legend when the panel is closed.
  const phoneVisibility = isPanelOpen ? "max-sm:hidden!" : "";
  return (
    <main aria-label={t("map.label")} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div className="relative min-h-0 flex-1">
          <MapCanvas
            years={data.years}
            year={year}
            bounds={data.mapBounds}
            imageUrl={mapImageUrl}
            layers={layers}
            places={data.places}
            selected={place}
            onPick={onPickPlace}
          />
          {layers.landuse && (
            <div className={`absolute top-3 right-3 sheet:top-auto sheet:right-auto sheet:bottom-3 sheet:left-3 sheet:z-10 sheet:flex sheet:max-h-[calc(100%-5rem)] ${phoneVisibility}`}>
              <ClassLegend year={year} defaultOpen={isWideScreen} />
            </div>
          )}
        </div>
        <div className={`absolute top-3.5 right-50 sheet:inset-x-0 sheet:top-14 ${filtersPosition} ${phoneVisibility}`}>
          <LayerFilters layers={layers} onChange={setLayers} />
        </div>
        <div className="absolute right-17 bottom-3 left-3 sheet:static">
          <Timeline
            items={timelineItems}
            year={year}
            placeName={place ? place.name : t("map.state")}
            onChange={onChangeYear}
          />
        </div>
      </div>
      <Attribution sources={data.sources} />
    </main>
  );
}

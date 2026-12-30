import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useState } from "react";
import { GeoJSON, ImageOverlay, MapContainer, Marker, Pane, TileLayer, Tooltip } from "react-leaflet";
import ZoomControl from "./ZoomControl.jsx";

const TILES_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

// With less zoom than this, the names of the municipalities cover each other.
const MIN_LABEL_ZOOM = 9;

/**
 * Map of the state in one year.
 * "bounds" is the content of bounds.json, "imageUrl" returns the address of an image and "layers"
 * tells which layers are visible: { landuse, water, municipalities, dams }.
 */
export default function MapCanvas({ years, year, bounds, imageUrl, layers, places, selected, onPick }) {
  const [map, setMap] = useState(null);
  const [showLabels, setShowLabels] = useState(false);
  const municipalities = places.filter((place) => place.type === "mun");
  const dams = places.filter((place) => place.type === "dam");

  const stateBounds = useMemo(
    () => L.latLngBounds([bounds.south, bounds.west], [bounds.north, bounds.east]),
    [bounds],
  );
  const visibleBounds = useMemo(
    () => (selected ? L.geoJSON(selected.feature).getBounds() : stateBounds),
    [selected, stateBounds],
  );

  /** Shows the open place, or the whole state, with some space around it. */
  function fit() {
    const size = map.getSize();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.fitBounds(visibleBounds, {
      paddingTopLeft: [size.x * 0.06, size.y * 0.2],
      paddingBottomRight: [size.x * 0.06, size.y * 0.15],
      maxZoom: 14,
      animate: !reduceMotion,
    });
  }

  useEffect(() => {
    if (map) fit();
  }, [map, visibleBounds]);

  useEffect(() => {
    if (!map) return;
    const updateLabels = () => setShowLabels(map.getZoom() >= MIN_LABEL_ZOOM);
    updateLabels();
    map.on("zoomend", updateLabels);
    return () => map.off("zoomend", updateLabels);
  }, [map]);

  // Leaflet does not notice when the side panel folds and the map gets wider.
  useEffect(() => {
    if (!map) return;
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  // White lines stand out over the land use, and dark lines over the base map.
  const lineColor = layers.landuse ? "white" : "var(--color-ink)";

  /** Line and fill of a municipality. When one is open, the others look darker. */
  function municipalityStyle(place) {
    const isDimmed = selected?.type === "mun" && place !== selected;
    return {
      className: "map-municipality",
      color: lineColor,
      weight: 1.3,
      fillColor: "var(--color-ink)",
      fillOpacity: isDimmed ? 0.42 : 0,
    };
  }

  /** Images of the year and its neighbors, already loaded so that changing the year is instant. */
  function renderImages(kind, zIndex) {
    const nearYears = years.filter((item) => Math.abs(item - year) <= 1);
    return nearYears.map((item) => (
      <ImageOverlay
        key={`${kind}-${item}`}
        url={imageUrl(kind, item)}
        bounds={stateBounds}
        opacity={item === year ? 1 : 0}
        zIndex={zIndex}
        className="map-image"
      />
    ));
  }

  return (
    <div className="relative isolate h-full">
      <MapContainer
        ref={setMap}
        bounds={stateBounds}
        maxBounds={stateBounds.pad(1)}
        minZoom={7}
        maxZoom={16}
        zoomSnap={0.25}
        zoomControl={false}
        attributionControl={false} // the Attribution component has the credits
        className="h-full !bg-canvas"
      >
        <TileLayer url={TILES_URL} className="map-tiles" />
        <Pane name="images" style={{ zIndex: 300 }}>
          {layers.landuse && renderImages("landuse", 1)}
          {layers.water && renderImages("water", 2)}
        </Pane>
        {layers.municipalities &&
          municipalities.map((place) => (
            <GeoJSON
              key={place.id}
              data={place.feature}
              style={municipalityStyle(place)}
              eventHandlers={{ click: () => onPick(place) }}
            >
              {showLabels && (
                <Tooltip permanent direction="center" className="map-label">
                  {place.name}
                </Tooltip>
              )}
            </GeoJSON>
          ))}
        {selected && (
          <GeoJSON
            key={selected.id}
            data={selected.feature}
            style={{ color: lineColor, weight: 3, fill: false }}
            interactive={false}
          />
        )}
        {layers.dams &&
          dams.map((place) => (
            <DamMarker key={place.id} place={place} isSelected={place === selected} onPick={onPick} />
          ))}
      </MapContainer>
      <div className="absolute right-3 bottom-3 z-[1000]">
        <ZoomControl onZoomIn={() => map.zoomIn()} onZoomOut={() => map.zoomOut()} onFit={fit} />
      </div>
    </div>
  );
}

/** Dot in the center of a dam. The keyboard can reach it, and Enter opens the dam. */
function DamMarker({ place, isSelected, onPick }) {
  const center = useMemo(() => L.geoJSON(place.feature).getBounds().getCenter(), [place]);
  const icon = useMemo(() => {
    const label = document.createElement("span");
    label.textContent = place.name;
    const className = isSelected ? "dam-marker dam-marker-selected" : "dam-marker";
    return L.divIcon({ html: label, className, iconSize: [24, 24] });
  }, [place, isSelected]);
  const eventHandlers = {
    click: () => onPick(place),
    keydown: (event) => {
      if (event.originalEvent.key === "Enter") onPick(place);
    },
  };
  return <Marker position={center} icon={icon} eventHandlers={eventHandlers} />;
}

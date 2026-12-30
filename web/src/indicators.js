// The indicators of the charts and tables, in the order of the design. "key" is the name of the
// series in indicators.json, and its label is "indicator.<key>" in the dictionaries.
export const INDICATORS = [
  { key: "water_ha", unit: "ha", color: "var(--color-water)" },
  { key: "rain_mm", unit: "mm", color: "var(--color-rain)" },
  { key: "built_ha", unit: "ha", color: "var(--color-built)" },
  { key: "industrial_ha", unit: "ha", color: "var(--color-industry)" },
  { key: "crops_ha", unit: "ha", color: "var(--color-crops)" },
];

/** True if OpenStreetMap has no industrial zones in the place, so every figure is zero. */
export function hasNoIndustry(series) {
  return series.industrial_ha.every((value) => value === 0);
}

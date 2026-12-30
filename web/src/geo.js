// Finds a place inside the map images, which use the Web Mercator projection.

/** Vertical position of a latitude in Web Mercator. */
function mercator(latitude) {
  return Math.log(Math.tan(Math.PI / 4 + (latitude * Math.PI) / 360));
}

/**
 * Smallest square of the image that contains a shape, in pixels: { x, y, side }.
 * "bounds" is the content of bounds.json and "image" has the width and height of the image.
 */
export function squareAround(feature, bounds, image) {
  const { type, coordinates } = feature.geometry;
  const points = type === "Polygon" ? coordinates.flat() : coordinates.flat(2);
  const north = mercator(bounds.north);
  const south = mercator(bounds.south);
  const xs = points.map(
    ([longitude]) => ((longitude - bounds.west) / (bounds.east - bounds.west)) * image.width,
  );
  const ys = points.map(
    ([, latitude]) => ((north - mercator(latitude)) / (north - south)) * image.height,
  );
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  const side = Math.max(width, height) + 4; // two pixels of margin on each side
  return {
    x: Math.min(...xs) - (side - width) / 2,
    y: Math.min(...ys) - (side - height) / 2,
    side,
  };
}

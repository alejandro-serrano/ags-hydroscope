import { useEffect, useRef } from "react";
import { squareAround } from "../geo.js";

const SIZE = 52; // pixels of each drawing

/**
 * Shape of the water of a dam in each year, cut from the map images. "items" is a list of
 * { year, imageUrl, label } and "bounds" is the content of bounds.json. A click opens the year.
 */
export default function WaterShapes({ items, feature, bounds, year, onPickYear }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {items.map((item) => (
        <button
          key={item.year}
          type="button"
          onClick={() => onPickYear(item.year)}
          aria-pressed={item.year === year}
          aria-label={item.label}
          title={item.label}
          className="flex flex-col items-center gap-0.5 rounded-lg border border-line py-1 text-note hover:bg-hover aria-pressed:border-accent aria-pressed:font-semibold aria-pressed:ring-1 aria-pressed:ring-accent"
        >
          <WaterShape imageUrl={item.imageUrl} feature={feature} bounds={bounds} />
          {item.year}
        </button>
      ))}
    </div>
  );
}

/** Piece of one map image, only the part around the dam. */
function WaterShape({ imageUrl, feature, bounds }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return; // the user already left this card
      const { x, y, side } = squareAround(feature, bounds, image);
      const context = canvas.getContext("2d");
      context.imageSmoothingEnabled = false; // each pixel is data: do not blend it
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, x, y, side, side, 0, 0, canvas.width, canvas.height);
    };
    image.src = imageUrl;
  }, [imageUrl, feature, bounds]);

  return <canvas ref={canvasRef} width={SIZE * 2} height={SIZE * 2} style={{ width: SIZE, height: SIZE }} />;
}

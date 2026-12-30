import { useEffect, useState } from "react";
import { useHectares, useT } from "../i18n/language.jsx";
import Icon from "./Icon.jsx";

const SECONDS_PER_YEAR = 1.1;
const MAX_BAR_HEIGHT = 32; // pixels

/**
 * One bar and one button per year, with a button that plays all of them.
 * "items" is a list of { year, water, warning }; warning is null, or the reason in dataNotes.json
 * why the figure is not reliable.
 */
export default function Timeline({ items, year, placeName, onChange }) {
  const t = useT();
  const formatHectares = useHectares();
  const [isPlaying, setIsPlaying] = useState(false);

  const position = items.findIndex((item) => item.year === year);
  const current = items[position];
  const firstYear = items[0].year;
  const lastYear = items.at(-1).year;
  const maxWater = Math.max(...items.map((item) => item.water));

  // While it plays, wait and go to the next year. It stops at the last one.
  useEffect(() => {
    if (!isPlaying) return;
    if (year === lastYear) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => onChange(items[position + 1].year), SECONDS_PER_YEAR * 1000);
    return () => clearTimeout(timer);
  }, [isPlaying, year]);

  function togglePlay() {
    if (!isPlaying && year === lastYear) onChange(firstYear);
    setIsPlaying(!isPlaying);
  }

  /** The user chose a year: show it and stop playing. */
  function pick(newYear) {
    setIsPlaying(false);
    onChange(newYear);
  }

  /** The left and right arrows move one year. */
  function onKeyDown(event) {
    let next;
    if (event.key === "ArrowRight") next = items[position + 1];
    if (event.key === "ArrowLeft") next = items[position - 1];
    if (!next) return;
    pick(next.year);
    event.currentTarget.querySelector(`[data-year="${next.year}"]`).focus();
  }

  return (
    <section
      aria-label={t("timeline.label")}
      className="rounded-xl bg-white px-3.5 pt-2 pb-1 text-note shadow-control"
    >
      <p className="flex justify-between gap-3">
        <span className="text-muted">{t("timeline.water", { place: placeName })}</span>
        <strong className="font-semibold whitespace-nowrap">
          {year}: {formatHectares(current.water)}
        </strong>
      </p>
      {current.warning && (
        <p className="flex items-start gap-1.5">
          <Icon name="warning" size={17} className="text-warning" />
          {t(`warning.${current.warning}`, { year })}
        </p>
      )}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? t("timeline.pause") : t("timeline.play", { firstYear, lastYear })}
          className="flex size-11 flex-none items-center justify-center rounded-full bg-accent text-white hover:bg-accent-dark"
        >
          <Icon name={isPlaying ? "pause" : "play"} />
        </button>
        <div onKeyDown={onKeyDown} className="flex min-w-0 flex-1">
          {items.map((item) => (
            <YearButton
              key={item.year}
              item={item}
              isCurrent={item.year === year}
              barHeight={maxWater > 0 ? (item.water / maxWater) * MAX_BAR_HEIGHT : 0}
              onClick={() => pick(item.year)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/** Button of one year. The bar is dashed when the figure is not reliable. */
function YearButton({ item, isCurrent, barHeight, onClick }) {
  const t = useT();
  const formatHectares = useHectares();
  const textKey = item.warning ? "timeline.unreliable" : "timeline.year";
  const label = t(textKey, { year: item.year, water: formatHectares(item.water) });

  let barColor = isCurrent ? "bg-accent" : "bg-water-soft";
  if (item.warning) barColor = "border-[1.5px] border-dashed border-accent";

  return (
    <button
      type="button"
      data-year={item.year}
      aria-pressed={isCurrent}
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex h-15.5 min-w-0 flex-1 flex-col items-center justify-end gap-0.5 border-b-3 border-transparent max-sm:text-credits -outline-offset-2 aria-pressed:border-accent aria-pressed:font-semibold"
    >
      {item.water > 0 && (
        <span
          className={`w-5.5 max-w-4/5 rounded-t-[3px] ${barColor}`}
          style={{ height: Math.max(barHeight, 2) }}
        />
      )}
      {item.year}
    </button>
  );
}

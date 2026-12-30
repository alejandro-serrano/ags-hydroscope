import { useT } from "../i18n/language.jsx";
import Icon from "./Icon.jsx";

const CHART_HEIGHT = 26;
const BAR_WIDTH = 6;
const BAR_SPACE = 8;

/**
 * Button of a place in a list: name, small bars with its water per year and the amount of the open
 * year. "yearIndex" is the position of that year in "values".
 */
export default function PlaceRow({ name, description, values, yearIndex, amount, isUnreliable, onClick }) {
  const t = useT();
  const maxValue = Math.max(...values);
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12.5 w-full items-center gap-3 border-b border-line px-5 py-1 text-left -outline-offset-2 hover:bg-hover"
    >
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-item leading-tight font-medium">
          {name}
          {isUnreliable && (
            <span title={t("value.unreliable")}>
              <Icon name="warning" size={16} className="text-warning" />
              <span className="sr-only">{t("value.unreliable")}</span>
            </span>
          )}
        </span>
        {description && <span className="block text-note text-muted">{description}</span>}
      </span>
      <svg aria-hidden="true" width={values.length * BAR_SPACE} height={CHART_HEIGHT} className="flex-none">
        {values.map((value, index) => {
          const height = maxValue > 0 ? (value / maxValue) * CHART_HEIGHT : 0;
          return (
            <rect
              key={index}
              x={index * BAR_SPACE}
              y={CHART_HEIGHT - height}
              width={BAR_WIDTH}
              height={height}
              className={index === yearIndex ? "fill-accent" : "fill-water-soft"}
            />
          );
        })}
      </svg>
      <span className="w-22 flex-none text-right font-semibold tabular-nums">{amount}</span>
    </button>
  );
}

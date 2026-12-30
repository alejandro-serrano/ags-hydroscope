import { useT } from "../i18n/language.jsx";
import Icon from "./Icon.jsx";

/**
 * Buttons that show or hide the layers of the map. On a phone they are one row that scrolls.
 * "layers" is an object such as { water: true, dams: false }; onChange receives the new one.
 */
export default function LayerFilters({ layers, onChange }) {
  const t = useT();
  return (
    <div role="group" aria-label={t("layers.label")} className="flex flex-wrap gap-2 sheet:flex-nowrap sheet:overflow-x-auto sheet:p-3 sheet:[scrollbar-width:none]">
      {Object.entries(layers).map(([id, isVisible]) => (
        <button
          key={id}
          type="button"
          aria-pressed={isVisible}
          onClick={() => onChange({ ...layers, [id]: !isVisible })}
          className="group flex h-9 flex-none items-center gap-2 rounded-full bg-white pr-3.5 pl-2.5 font-medium text-muted shadow-control hover:bg-hover aria-pressed:text-ink pointer-coarse:h-11"
        >
          <span className="flex size-4.5 items-center justify-center rounded-full border-[1.5px] border-control text-white group-aria-pressed:border-accent group-aria-pressed:bg-accent">
            <Icon name="check" size={12} />
          </span>
          {t(`layers.${id}`)}
        </button>
      ))}
    </div>
  );
}

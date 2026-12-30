import { useT } from "../i18n/language.jsx";
import Icon from "./Icon.jsx";

/** Buttons to center the map and to zoom in and out. */
export default function ZoomControl({ onZoomIn, onZoomOut, onFit }) {
  const t = useT();
  const buttons = [
    { icon: "fit", label: t("map.fit"), onClick: onFit },
    { icon: "plus", label: t("map.zoomIn"), onClick: onZoomIn },
    { icon: "minus", label: t("map.zoomOut"), onClick: onZoomOut },
  ];
  return (
    <div className="flex flex-col divide-y divide-line overflow-hidden rounded-xl shadow-control sheet:flex-row sheet:divide-x sheet:divide-y-0">
      {buttons.map(({ icon, label, onClick }) => (
        <button
          key={icon}
          type="button"
          onClick={onClick}
          aria-label={label}
          title={label}
          className="flex size-10 items-center justify-center bg-white -outline-offset-2 hover:bg-hover pointer-coarse:size-11"
        >
          <Icon name={icon} size={20} />
        </button>
      ))}
    </div>
  );
}

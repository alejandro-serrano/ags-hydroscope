import { useT } from "../i18n/language.jsx";
import Icon from "./Icon.jsx";

/**
 * Panel that folds: beside the map on wide screens, a sheet under it on phones and upright tablets.
 * Folding only hides the content, so it comes back as the user left it.
 */
export default function SidePanel({ open, onToggle, children }) {
  const t = useT();
  const label = open ? t("panel.close") : t("panel.open");
  const arrowDirection = open ? "sheet:-rotate-90" : "rotate-180 sheet:rotate-90";
  return (
    <div className="relative z-10 flex flex-none bg-white shadow-panel sheet:flex-col-reverse">
      <aside
        hidden={!open}
        aria-label={t("panel.label")}
        tabIndex={0} // the keyboard can scroll it
        className="w-102 overflow-y-auto pt-19.5 pb-5 -outline-offset-2 sheet:h-[30dvh] sheet:w-full sheet:pt-0"
      >
        {children}
      </aside>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={label}
        title={label}
        className="absolute top-1/2 left-full flex h-12 w-6 -translate-y-1/2 items-center justify-center rounded-r-lg bg-white shadow-float hover:bg-hover pointer-coarse:w-11 sheet:static sheet:h-11 sheet:w-full sheet:translate-y-0 sheet:rounded-none sheet:shadow-none"
      >
        <Icon name="left" size={16} className={arrowDirection} />
      </button>
    </div>
  );
}

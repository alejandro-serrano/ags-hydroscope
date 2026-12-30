import { useT } from "../i18n/language.jsx";
import Icon from "./Icon.jsx";
import LanguageSwitch from "./LanguageSwitch.jsx";

const ITEMS = [
  { view: "map", icon: "map" },
  { view: "compare", icon: "compare" },
  { view: "about", icon: "info" },
];

/** Main navigation: a rail on the left, or a bar at the bottom of a phone. */
export default function NavRail({ view, onNavigate, lang, onLanguageChange }) {
  const t = useT();
  return (
    <nav
      aria-label={t("nav.label")}
      className="z-30 flex w-19 flex-none flex-col items-center gap-1.5 border-r border-line bg-white pt-3.5 pb-2.5 max-sm:w-full max-sm:flex-row max-sm:gap-0 max-sm:border-t max-sm:border-r-0 max-sm:px-1.5 max-sm:py-1"
    >
      <button
        type="button"
        onClick={() => onNavigate("home")}
        aria-label={`${t("app.name")}, ${t("nav.home")}`}
        aria-current={view === "home" ? "page" : undefined}
        title={t("nav.home")}
        className="mb-2 flex h-11 w-12 flex-none items-center justify-center max-sm:mb-0"
      >
        <Logo />
      </button>
      {ITEMS.map((item) => (
        <button
          key={item.view}
          type="button"
          onClick={() => onNavigate(item.view)}
          aria-current={view === item.view ? "page" : undefined}
          className="group flex min-h-14 w-17 flex-col items-center justify-center gap-0.5 text-xs leading-tight max-sm:w-auto max-sm:flex-1"
        >
          <span className="flex h-7.5 w-12 items-center justify-center rounded-full group-hover:bg-hover group-aria-[current=page]:bg-accent-soft">
            <Icon name={item.icon} />
          </span>
          {t(`nav.${item.view}`)}
        </button>
      ))}
      <div className="mt-auto max-sm:mt-0 max-sm:ml-1">
        <LanguageSwitch lang={lang} onChange={onLanguageChange} />
      </div>
    </nav>
  );
}

/** Drop with water on top and dry soil below. */
function Logo() {
  return (
    <svg aria-hidden="true" width="24" height="32" viewBox="0 0 18 24">
      <path d="M9 1C9 1 1.5 10.2 1.5 15.2a7.5 7.5 0 0 0 15 0C16.5 10.2 9 1 9 1Z" fill="#419bdf" />
      <path d="M1.6 16.4a7.5 7.5 0 0 0 14.8 0c-2.5 1.5-5-1-7.4 0s-4.9 1.5-7.4 0Z" fill="#a8721a" />
    </svg>
  );
}

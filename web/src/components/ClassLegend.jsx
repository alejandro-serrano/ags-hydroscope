import { CLASSES } from "../classes.js";
import { useLanguage, useT } from "../i18n/language.jsx";

/** Colors and names of the land use classes. The user can fold it. */
export default function ClassLegend({ year, defaultOpen = true }) {
  const t = useT();
  const lang = useLanguage();
  return (
    <details open={defaultOpen} className="overflow-y-auto rounded-xl bg-white px-3.5 py-2 text-note shadow-control">
      <summary className="cursor-pointer font-semibold pointer-coarse:py-2">
        {t("legend.title", { year })}
      </summary>
      <ul className="mt-1 grid gap-x-4 gap-y-1 sheet:grid-cols-2">
        {CLASSES.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <span className="size-3 rounded-[3px]" style={{ background: item.color }} />
            {item[lang]}
          </li>
        ))}
      </ul>
    </details>
  );
}

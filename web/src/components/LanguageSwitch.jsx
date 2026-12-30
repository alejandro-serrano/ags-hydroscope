import { LANGUAGES, useT } from "../i18n/language.jsx";

/** ES / EN selector. Vertical in the side rail, horizontal in the bottom bar of a phone. */
export default function LanguageSwitch({ lang, onChange }) {
  const t = useT();
  return (
    <div
      role="group"
      aria-label={t("language.label")}
      className="flex flex-col rounded-[18px] border border-control max-sm:flex-row"
    >
      {LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === lang}
          onClick={() => onChange(code)}
          className="h-9 w-11 rounded-[17px] font-medium uppercase hover:bg-hover aria-pressed:bg-accent aria-pressed:font-semibold aria-pressed:text-white max-lg:h-11"
        >
          {code}
        </button>
      ))}
    </div>
  );
}

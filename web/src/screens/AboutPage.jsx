import Attribution from "../components/Attribution.jsx";
import { useT } from "../i18n/language.jsx";

/** Page that will explain sources, method and limitations. */
export default function AboutPage({ sources }) {
  const t = useT();
  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <h1 className="font-display text-display">{t("about.title")}</h1>
        <p className="mt-4 text-base text-muted">{t("app.pending")}</p>
      </div>
      <Attribution sources={sources} />
    </main>
  );
}

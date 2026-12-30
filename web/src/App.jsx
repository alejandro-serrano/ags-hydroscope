import { useEffect, useState } from "react";
import { loadData } from "./data.js";
import { useUrlState } from "./hooks/useUrlState.js";
import { DEFAULT_LANGUAGE, LANGUAGES, LanguageProvider, useT } from "./i18n/language.jsx";
import Site from "./Site.jsx";

/** Loads the data, sets the language and shows the site. */
export default function App() {
  const [url, updateUrl] = useUrlState();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const lang = LANGUAGES.includes(url.lang) ? url.lang : DEFAULT_LANGUAGE;

  useEffect(() => {
    loadData()
      .then(setData)
      .catch((error) => {
        console.error(error);
        setFailed(true);
      });
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LanguageProvider lang={lang}>
      {data && <Site data={data} url={url} updateUrl={updateUrl} lang={lang} />}
      {!data && <Status textKey={failed ? "app.error" : "app.loading"} />}
    </LanguageProvider>
  );
}

/** Message shown while there is no data. */
function Status({ textKey }) {
  const t = useT();
  return (
    <p role="status" className="flex h-dvh items-center justify-center p-5 text-base">
      {t(textKey)}
    </p>
  );
}

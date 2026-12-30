import { useEffect, useState } from "react";

/** Reads the URL as a plain object: ?mun=001&lang=en becomes { mun: "001", lang: "en" }. */
function readUrl() {
  return Object.fromEntries(new URLSearchParams(window.location.search));
}

/**
 * Keeps the state of the page in the URL, so a link opens the same view.
 * Returns [state, update]. update({ mun: "001" }) changes one value; null removes it.
 * With { replace: true } the change is not a new step for the back button.
 */
export function useUrlState() {
  const [state, setState] = useState(readUrl);

  // The back and forward buttons of the browser also change the state.
  useEffect(() => {
    const onPopState = () => setState(readUrl());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  function update(changes, { replace = false } = {}) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    // Nothing changed: do not add a repeated step to the browser history.
    if (url.href === window.location.href) return;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    setState(readUrl());
  }

  return [state, update];
}

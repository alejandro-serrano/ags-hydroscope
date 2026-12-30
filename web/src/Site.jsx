import { useState } from "react";
import NavRail from "./components/NavRail.jsx";
import SearchBox from "./components/SearchBox.jsx";
import SidePanel from "./components/SidePanel.jsx";
import AboutPage from "./screens/AboutPage.jsx";
import ComparePanel from "./screens/ComparePanel.jsx";
import HomePanel from "./screens/HomePanel.jsx";
import MapArea from "./screens/MapArea.jsx";
import PlaceListPanel from "./screens/PlaceListPanel.jsx";
import PlacePanel from "./screens/PlacePanel.jsx";

const VIEWS = ["home", "map", "compare", "about"];
const NO_PLACE = { mun: null, dam: null };

/** The whole page. It reads what to show from the URL, and every action changes the URL. */
export default function Site({ data, url, updateUrl, lang }) {
  const { places, years, sources } = data;
  const [panelOpen, setPanelOpen] = useState(true);

  // A URL typed by hand may have values that do not exist: use the default ones.
  const place = places.find((item) => item.id === url[item.type]) ?? null;
  const year = years.find((item) => String(item) === url.year) ?? years.at(-1);
  const defaultView = place ? "map" : "home";
  const view = VIEWS.includes(url.view) ? url.view : defaultView;

  /** Changes the screen. Home also closes the open place. */
  function navigate(nextView) {
    updateUrl(nextView === "home" ? { view: null, ...NO_PLACE } : { view: nextView });
  }

  /** Opens a municipality or a dam, without leaving the comparison. */
  function openPlace(nextPlace) {
    const nextView = view === "compare" ? "compare" : "map";
    updateUrl({ view: nextView, ...NO_PLACE, [nextPlace.type]: nextPlace.id });
    setPanelOpen(true);
  }

  /** Goes back to the whole state, on the same screen. */
  function closePlace() {
    updateUrl({ view, ...NO_PLACE });
  }

  /** Shows another year. It replaces the URL, so that "back" does not go through every year. */
  function changeYear(nextYear) {
    updateUrl({ year: nextYear }, { replace: true });
  }

  return (
    <div className="flex h-dvh overflow-hidden max-sm:flex-col-reverse">
      <NavRail
        view={view}
        onNavigate={navigate}
        lang={lang}
        onLanguageChange={(nextLang) => updateUrl({ lang: nextLang })}
      />
      {view === "about" ? (
        <AboutPage sources={sources} />
      ) : (
        <div className="relative flex min-h-0 min-w-0 flex-1 sheet:flex-col-reverse">
          <div className="absolute top-3 left-3 z-20 w-96 sheet:right-3 sheet:w-auto">
            <SearchBox places={places} selected={place} onPick={openPlace} onClear={closePlace} />
          </div>
          <SidePanel open={panelOpen} onToggle={() => setPanelOpen(!panelOpen)}>
            {view === "home" && (
              <HomePanel
                data={data}
                year={year}
                onExplore={() => navigate("map")}
                onChangeYear={changeYear}
              />
            )}
            {view === "map" && !place && (
              <PlaceListPanel places={places} years={years} year={year} onPick={openPlace} />
            )}
            {view === "map" && place && (
              <PlacePanel
                key={place.id}
                data={data}
                place={place}
                year={year}
                onPick={openPlace}
                onCompare={() => navigate("compare")}
                onClose={closePlace}
                onChangeYear={changeYear}
              />
            )}
            {view === "compare" && <ComparePanel place={place} />}
          </SidePanel>
          <MapArea
            data={data}
            year={year}
            place={place}
            isPanelOpen={panelOpen}
            onPickPlace={openPlace}
            onChangeYear={changeYear}
          />
        </div>
      )}
    </div>
  );
}

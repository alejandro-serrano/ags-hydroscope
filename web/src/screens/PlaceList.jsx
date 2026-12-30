import PlaceRow from "../components/PlaceRow.jsx";
import { useAmount, useT } from "../i18n/language.jsx";
import { describePlace, waterWarning } from "../places.js";

/** Rows of several places with their water in one year. */
export default function PlaceList({ places, years, year, showDescription = false, onPick }) {
  const t = useT();
  const formatAmount = useAmount();
  const yearIndex = years.indexOf(year);
  return (
    <ul>
      {places.map((place) => (
        <li key={place.id}>
          <PlaceRow
            name={place.name}
            description={showDescription ? describePlace(place, t) : null}
            values={place.series.water_ha}
            yearIndex={yearIndex}
            amount={formatAmount(place.series.water_ha[yearIndex], "ha")}
            isUnreliable={waterWarning(place, year) !== null}
            onClick={() => onPick(place)}
          />
        </li>
      ))}
    </ul>
  );
}

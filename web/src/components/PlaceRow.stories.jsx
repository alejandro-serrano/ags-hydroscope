import { loadData } from "../data.js";
import { useAmount } from "../i18n/language.jsx";
import PlaceRow from "./PlaceRow.jsx";

export default {
  title: "Cards/PlaceRow",
  component: PlaceRow,
  loaders: [loadData],
  render: (args, { loaded }) => <Example {...args} data={loaded} />,
};

/** Row of one place in the last year. */
function Example({ data, placeName, ...args }) {
  const formatAmount = useAmount();
  const { series, municipality } = data.places.find((item) => item.name === placeName);
  return (
    <PlaceRow
      {...args}
      name={placeName}
      description={municipality === placeName ? null : municipality}
      values={series.water_ha}
      yearIndex={data.years.length - 1}
      amount={formatAmount(series.water_ha.at(-1), "ha")}
      onClick={() => {}}
    />
  );
}

export const Municipality = { args: { placeName: "Calvillo" } };
export const UnreliableDam = { args: { placeName: "Abelardo L. Rodríguez", isUnreliable: true } };

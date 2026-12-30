import { userEvent } from "storybook/test";
import { loadData } from "../data.js";
import SearchBox from "./SearchBox.jsx";

export default {
  title: "Structure/SearchBox",
  component: SearchBox,
  loaders: [loadData], // the same files the site reads
  args: { onPick: () => {}, onClear: () => {} },
  render: ({ selectedId, ...args }, { loaded: { places } }) => (
    <div className="h-100 max-w-96">
      <SearchBox {...args} places={places} selected={places.find((p) => p.id === selectedId) ?? null} />
    </div>
  ),
};

/** Types a text in the search field. */
function typeText(text) {
  return async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox"), text);
  };
}

export const Empty = {};
export const Selected = { args: { selectedId: "dam_01" } };
export const WithoutAccents = { play: typeText("cosio") };
export const NoResults = { play: typeText("zzz") };

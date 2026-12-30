import { loadData } from "../data.js";
import ClassLegend from "./ClassLegend.jsx";

export default {
  title: "Map/ClassLegend",
  component: ClassLegend,
  loaders: [loadData],
  render: (args, { loaded: { years } }) => (
    <div className="flex">
      <ClassLegend {...args} year={years.at(-1)} />
    </div>
  ),
};

export const Open = { args: { defaultOpen: true } };
export const Folded = { args: { defaultOpen: false } };

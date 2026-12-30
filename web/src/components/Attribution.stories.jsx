import { loadData } from "../data.js";
import Attribution from "./Attribution.jsx";

export default {
  title: "Structure/Attribution",
  component: Attribution,
  loaders: [loadData],
  render: (args, { loaded: { sources } }) => <Attribution sources={sources} />,
};

export const Default = {};

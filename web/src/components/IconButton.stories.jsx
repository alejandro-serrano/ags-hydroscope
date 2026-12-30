import { useT } from "../i18n/language.jsx";
import IconButton from "./IconButton.jsx";

export default { title: "Structure/IconButton", component: IconButton };

/** Shows the button with a label from the dictionaries. */
function Example({ labelKey, ...props }) {
  const t = useT();
  return <IconButton label={t(labelKey)} {...props} />;
}

export const Default = { render: () => <Example icon="close" labelKey="search.clear" /> };
export const Accent = {
  render: () => <Example icon="search" labelKey="search.submit" className="text-accent" />,
};

import LanguageSwitch from "./LanguageSwitch.jsx";

export default { title: "Structure/LanguageSwitch", component: LanguageSwitch, args: { onChange: () => {} } };

// The active language follows the selector of the Storybook toolbar.
export const Default = {
  render: (args, { globals }) => (
    <div className="flex">
      <LanguageSwitch {...args} lang={globals.lang} />
    </div>
  ),
};

// Component catalog. Development only: the site never loads it.
export default {
  framework: "@storybook/react-vite",
  stories: ["../src/components/*.stories.jsx"],
  addons: ["@storybook/addon-a11y"],
  staticDirs: ["../public"], // the stories read the same data files as the site
  core: { disableTelemetry: true },
};

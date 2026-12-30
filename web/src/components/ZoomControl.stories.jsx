import ZoomControl from "./ZoomControl.jsx";

export default {
  title: "Map/ZoomControl",
  component: ZoomControl,
  args: { onZoomIn: () => {}, onZoomOut: () => {}, onFit: () => {} },
  render: (args) => (
    <div className="flex">
      <ZoomControl {...args} />
    </div>
  ),
};

export const Default = {};

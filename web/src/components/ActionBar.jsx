import Icon from "./Icon.jsx";

/** Row of actions with a round icon and its name. "actions" is a list of { icon, label, onClick }. */
export default function ActionBar({ actions }) {
  return (
    <div className="flex border-y border-line py-2">
      {actions.map((action) => (
        <button
          key={action.label}
          type="button"
          onClick={action.onClick}
          className="group flex flex-1 flex-col items-center gap-1 py-1 text-note font-medium text-accent"
        >
          <span className="flex size-10 items-center justify-center rounded-full border border-accent group-hover:bg-accent-soft">
            <Icon name={action.icon} size={20} />
          </span>
          {action.label}
        </button>
      ))}
    </div>
  );
}

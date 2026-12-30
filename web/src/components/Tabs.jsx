import { useId } from "react";

/**
 * Tabs with their content. "tabs" is a list of { id, label }; children is the content of the
 * active tab. The left and right arrows move between tabs.
 */
export default function Tabs({ label, tabs, active, onChange, children }) {
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const tabId = (id) => `${baseId}-${id}`;

  /** Moves to the previous or next tab; after the last one comes the first one. */
  function onKeyDown(event) {
    let index = tabs.findIndex((tab) => tab.id === active);
    if (event.key === "ArrowRight") index += 1;
    else if (event.key === "ArrowLeft") index -= 1;
    else return;
    const next = tabs.at(index % tabs.length);
    onChange(next.id);
    document.getElementById(tabId(next.id)).focus();
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex border-b border-line"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={tabId(tab.id)}
            aria-selected={tab.id === active}
            aria-controls={panelId}
            tabIndex={tab.id === active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className="h-11 flex-1 border-b-3 border-transparent font-medium text-muted -outline-offset-2 hover:bg-hover aria-selected:border-accent aria-selected:text-accent"
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={panelId} aria-labelledby={tabId(active)}>
        {children}
      </div>
    </div>
  );
}

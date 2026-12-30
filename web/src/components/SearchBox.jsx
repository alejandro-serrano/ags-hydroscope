import { useEffect, useId, useRef, useState } from "react";
import { useT } from "../i18n/language.jsx";
import { describePlace, findPlaces } from "../places.js";
import Icon from "./Icon.jsx";
import IconButton from "./IconButton.jsx";

/** Keeps the focus in the text field when the user clicks something else in the box. */
function keepFocus(event) {
  event.preventDefault();
}

/**
 * Search field with suggestions. It ignores accents and works with the arrows, Enter and Escape.
 * "selected" is the open place or null; onPick receives a place and onClear closes the open one.
 */
export default function SearchBox({ places, selected, onPick, onClear }) {
  const t = useT();
  const listId = useId();
  const inputRef = useRef(null);
  const [text, setText] = useState(null); // null means that the list is closed
  const [highlighted, setHighlighted] = useState(-1); // position in the list; -1 is none

  const isOpen = text !== null;
  const matches = isOpen ? findPlaces(places, text) : [];

  /** Opens the list with the places that match, and highlights the first one. */
  function search(newText) {
    setText(newText);
    setHighlighted(newText === "" ? -1 : 0);
  }

  function closeList() {
    setText(null);
  }

  function pick(place) {
    closeList();
    inputRef.current.blur();
    onPick(place);
  }

  /** Enter or the search button: opens the highlighted place, or shows the list. */
  function onSubmit(event) {
    event.preventDefault();
    if (matches[highlighted]) {
      pick(matches[highlighted]);
    } else {
      inputRef.current.focus();
      search(text ?? "");
    }
  }

  function onKeyDown(event) {
    if (event.key === "Escape") closeList();
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) search("");
      else setHighlighted(Math.min(highlighted + 1, matches.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted(Math.max(highlighted - 1, 0));
    }
  }

  /** Closes the list when the focus leaves the whole box, not when it moves inside it. */
  function onBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) closeList();
  }

  return (
    <form role="search" onSubmit={onSubmit} onBlur={onBlur}>
      <div className="flex h-12 items-center rounded-full bg-white pr-1.5 pl-5 shadow-float focus-within:ring-2 focus-within:ring-accent">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-label={t("search.label")}
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={matches[highlighted] && `${listId}-${highlighted}`}
          placeholder={t("search.label")}
          value={text ?? selected?.name ?? ""}
          onFocus={() => search("")}
          onChange={(event) => search(event.target.value)}
          onKeyDown={onKeyDown}
          className="h-11 min-w-0 flex-1 text-base outline-none placeholder:text-muted"
        />
        <div className="flex" onMouseDown={keepFocus}>
          {(isOpen || selected) && (
            <IconButton icon="close" label={t("search.clear")} onClick={isOpen ? closeList : onClear} />
          )}
          <IconButton icon="search" label={t("search.submit")} type="submit" className="text-accent" />
        </div>
      </div>
      {isOpen && (
        <Results listId={listId} matches={matches} highlighted={highlighted} onPick={pick} />
      )}
    </form>
  );
}

/** List of places under the field, or a message when there are none. */
function Results({ listId, matches, highlighted, onPick }) {
  const t = useT();
  const highlightedRef = useRef(null);

  // The arrows can reach a place that is out of sight.
  useEffect(() => {
    highlightedRef.current?.scrollIntoView({ block: "nearest" });
  }, [highlighted]);

  return (
    <div
      onMouseDown={keepFocus}
      className="mt-1.5 max-h-[50dvh] overflow-y-auto rounded-2xl bg-white py-2 shadow-menu"
    >
      <ul id={listId} role="listbox" aria-label={t("search.label")}>
        {matches.map((place, index) => (
          <li
            key={place.id}
            id={`${listId}-${index}`}
            ref={index === highlighted ? highlightedRef : null}
            role="option"
            aria-selected={index === highlighted}
            onClick={() => onPick(place)}
            className="flex min-h-11 cursor-pointer items-center gap-3.5 px-5 py-1 text-item hover:bg-hover aria-selected:bg-hover"
          >
            <Icon name="pin" size={18} />
            <span>
              <span className="font-medium">{place.name}</span>{" "}
              <span className="text-note text-muted">{describePlace(place, t)}</span>
            </span>
          </li>
        ))}
      </ul>
      {matches.length === 0 && (
        <p role="status" className="px-5 py-2 text-muted">
          {t("search.empty")}
        </p>
      )}
    </div>
  );
}

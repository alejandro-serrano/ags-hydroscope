import { useList, useT } from "../i18n/language.jsx";
import Icon from "./Icon.jsx";

/** Why some water figures are not reliable. "notes" is a list of { reason, years }. */
export default function WaterNotes({ notes }) {
  const t = useT();
  const formatList = useList();
  return notes.map((note) => (
    <p key={note.reason} className="flex items-start gap-2 text-note text-muted">
      <Icon name="warning" size={17} className="text-warning" />
      {t(`note.${note.reason}`, { years: formatList(note.years) })}
    </p>
  ));
}

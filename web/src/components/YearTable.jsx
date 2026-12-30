import { useNumber, useT } from "../i18n/language.jsx";

/**
 * Table with one row per year. "columns" is a list of { label, unit, values, emptyText }; a column
 * with "emptyText" shows it instead of its figures.
 */
export default function YearTable({ label, years, year, columns }) {
  const t = useT();
  const formatNumber = useNumber();
  return (
    <table aria-label={label} className="w-full text-xs tabular-nums">
      <thead className="align-bottom text-muted">
        <tr className="border-b border-line">
          <th scope="col" className="py-2 pl-1 text-left font-medium">
            {t("table.year")}
          </th>
          {columns.map((column) => (
            <th key={column.label} scope="col" className="px-1 py-2 text-right font-medium">
              {column.label}
              <br />
              {column.unit}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {years.map((item, index) => (
          <tr
            key={item}
            className={`border-b border-line ${item === year ? "bg-accent-soft font-semibold" : ""}`}
          >
            <th scope="row" className="py-2 pl-1 text-left font-semibold">
              {item}
            </th>
            {columns.map((column) => (
              <td key={column.label} className="px-1 py-2 text-right">
                {column.emptyText ?? formatNumber(column.values[index])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Small box with the figures of one year. "rows" is a list of { label, amount, color, note }. */
export default function ChartTooltip({ year, rows }) {
  return (
    <div className="rounded-lg bg-white px-3 py-2 text-note shadow-menu">
      <p className="font-semibold">{year}</p>
      {rows.map((row) => (
        <p key={row.label} className="flex items-center gap-2">
          <span className="h-0.5 w-3 flex-none" style={{ background: row.color }} />
          <span className="text-muted">{row.label}</span>
          <strong className="ml-auto pl-2 font-semibold whitespace-nowrap">{row.amount}</strong>
          {row.note}
        </p>
      ))}
    </div>
  );
}

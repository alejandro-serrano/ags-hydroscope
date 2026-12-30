/** List of figures with the color of their line. "items" is a list of { label, color, amount }. */
export default function IndicatorList({ items }) {
  return (
    <dl>
      {items.map((item) => (
        <div key={item.label} className="flex min-h-8 items-center justify-between gap-3 border-b border-line">
          <dt className="flex items-center gap-3">
            <span className="size-3 rounded-[3px]" style={{ background: item.color }} />
            {item.label}
          </dt>
          <dd className="text-right font-semibold tabular-nums">{item.amount}</dd>
        </div>
      ))}
    </dl>
  );
}

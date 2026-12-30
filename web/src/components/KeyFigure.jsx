/** One important figure with its label above. */
export default function KeyFigure({ label, amount }) {
  return (
    <div>
      <p className="text-muted">{label}</p>
      <p className="font-display text-figure">{amount}</p>
    </div>
  );
}

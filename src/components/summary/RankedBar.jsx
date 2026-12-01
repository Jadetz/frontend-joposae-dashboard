// One row of a ranked list: label and numbers on top, a bar under them.
// The longest bar is the largest row (width = value / max), as in ringkasan.png.
// The bar is decoration; the numbers beside the label say the same thing as text.
function RankedBar({ label, value, max, children, barClass }) {
  const width = max === 0 ? 0 : (value / max) * 100;
  return (
    <li className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="font-semibold text-heading">{label}</span>
        <span className="text-secondary">{children}</span>
      </div>
      <div aria-hidden="true" className="h-2.5">
        <div
          className={`h-full rounded-sm ${barClass}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </li>
  );
}

export default RankedBar;

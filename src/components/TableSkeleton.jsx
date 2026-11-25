import Skeleton from "./Skeleton.jsx";

// Stands in for a data table on first load: the same card, a header line, and grey rows.
function TableSkeleton({ label, columns = 5, rows = 6 }) {
  const columnList = Array.from({ length: columns }, (_, index) => index);
  const rowList = Array.from({ length: rows }, (_, index) => index);

  return (
    <div
      role="status"
      className="overflow-hidden rounded-lg border border-line bg-card shadow-card"
    >
      <span className="sr-only">{label}</span>
      <div className="flex gap-6 border-b border-line px-4 py-3">
        {columnList.map((column) => (
          <Skeleton key={column} className="h-3 flex-1" />
        ))}
      </div>
      <div className="divide-y divide-divider-soft">
        {rowList.map((row) => (
          <div key={row} className="flex gap-6 px-4 py-3.5">
            {columnList.map((column) => (
              <Skeleton key={column} className="h-4 flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default TableSkeleton;

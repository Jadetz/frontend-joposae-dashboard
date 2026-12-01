import Skeleton from "./Skeleton.jsx";

// Grey lines standing in for the rows of a card on first load.
// No role="status" here: SectionBody wraps it and gives the one status text.
function SkeletonLines({ count = 4, lineClassName = "h-4" }) {
  const lines = Array.from({ length: count }, (_, index) => index);
  return (
    <div className="flex flex-col gap-3.5">
      {lines.map((line) => (
        <Skeleton key={line} className={lineClassName} />
      ))}
    </div>
  );
}

export default SkeletonLines;

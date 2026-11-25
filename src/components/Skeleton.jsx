// One grey placeholder block; className gives its size.
// Hidden from screen readers: the parent's role="status" text speaks for it.
function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-skeleton motion-reduce:animate-none ${className}`}
    />
  );
}

export default Skeleton;

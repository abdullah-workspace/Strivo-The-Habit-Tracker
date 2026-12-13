export default function Skeleton({ className = '', ...props }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-control bg-border/70 ${className}`}
      {...props}
    />
  );
}

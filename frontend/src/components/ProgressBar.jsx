export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  ariaLabel,
  className = '',
  fillClassName = 'bg-accent'
}) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? Math.min(Math.max(value, 0), safeMax) : 0;
  const percentage = (safeValue / safeMax) * 100;

  return (
    <div className={className}>
      {label && <div className="mb-2 flex justify-between text-xs text-text-secondary">{label}</div>}
      <div
        role="progressbar"
        aria-label={ariaLabel || (typeof label === 'string' ? label : undefined)}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={safeValue}
        className="h-2 overflow-hidden rounded-full bg-progress-track"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-200 ${fillClassName}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

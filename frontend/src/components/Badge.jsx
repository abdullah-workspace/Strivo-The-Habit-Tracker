const styles = {
  active: 'bg-success/10 text-success',
  success: 'bg-success/10 text-success',
  paused: 'bg-warning/15 text-warning',
  warning: 'bg-warning/15 text-warning',
  archived: 'bg-background text-text-secondary',
  locked: 'bg-background text-text-secondary',
  unlocked: 'bg-accent/20 text-text-primary',
  neutral: 'bg-background text-text-secondary',
  danger: 'bg-danger/10 text-danger'
};

export default function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span className={`inline-flex min-h-6 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[variant] || styles.neutral} ${className}`}>
      {children}
    </span>
  );
}

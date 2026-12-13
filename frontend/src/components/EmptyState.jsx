import { CircleCheck } from 'lucide-react';

export default function EmptyState({
  title,
  description,
  action,
  icon: Icon = CircleCheck,
  className = ''
}) {
  return (
    <div className={`flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center ${className}`}>
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sand text-sand-foreground">
        <Icon aria-hidden="true" className="h-6 w-6" />
      </span>
      <h2 className="text-base font-semibold text-text-primary">{title}</h2>
      {description && <p className="mt-2 max-w-md text-sm text-text-secondary">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

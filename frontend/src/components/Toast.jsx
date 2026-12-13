import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import Button from './Button';

const appearance = {
  success: { Icon: CheckCircle2, role: 'status', color: 'text-success' },
  error: { Icon: AlertCircle, role: 'alert', color: 'text-danger' },
  info: { Icon: Info, role: 'status', color: 'text-focus' },
  warning: { Icon: AlertCircle, role: 'status', color: 'text-warning' }
};

export default function Toast({ message, variant = 'success', onDismiss }) {
  const { Icon, role, color } = appearance[variant] || appearance.info;
  return (
    <div
      role={role}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      className="pointer-events-auto flex items-center gap-3 rounded-card border border-border bg-surface p-3 shadow-menu"
    >
      <Icon aria-hidden="true" className={`h-5 w-5 shrink-0 ${color}`} />
      <p className="flex-1 text-sm text-text-primary">{message}</p>
      <Button
        variant="ghost"
        className="min-h-11 min-w-11 px-2"
        aria-label="Dismiss notification"
        onClick={onDismiss}
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </Button>
    </div>
  );
}

import { forwardRef } from 'react';
import { LoaderCircle } from 'lucide-react';

const variants = {
  primary: 'border border-primary bg-primary text-primary-foreground hover:brightness-110 dark:border-accent',
  secondary: 'border border-border bg-surface text-text-primary hover:bg-sand',
  destructive: 'border border-danger bg-danger text-surface hover:brightness-110',
  ghost: 'border border-transparent bg-transparent text-text-primary hover:bg-sand'
};

const Button = forwardRef(function Button(
  {
    as: Element = 'button',
    children,
    variant = 'primary',
    loading = false,
    disabled = false,
    className = '',
    type = 'button',
    ...props
  },
  ref
) {
  const nativeButtonProps = Element === 'button' ? { type } : {};
  return (
    <Element
      ref={ref}
      {...nativeButtonProps}
      disabled={Element === 'button' ? disabled || loading : undefined}
      aria-busy={loading || undefined}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-4 text-sm font-semibold transition-colors active:brightness-95 disabled:cursor-not-allowed disabled:opacity-55 ${variants[variant]} ${className}`}
      {...props}
    >
      {loading && <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />}
      {children}
    </Element>
  );
});

export default Button;

import { forwardRef, useId } from 'react';

const Input = forwardRef(function Input(
  { label, error, hint, id, className = '', ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const descriptionId = `${inputId}-description`;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-[13px] font-semibold text-text-primary">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? descriptionId : undefined}
        className={`min-h-11 w-full rounded-control border bg-surface px-3 text-sm text-text-primary placeholder:text-text-secondary focus:border-focus disabled:cursor-not-allowed disabled:opacity-60 ${error ? 'border-danger' : 'border-border'} ${className}`}
        {...props}
      />
      {(error || hint) && (
        <p
          id={descriptionId}
          className={`text-xs leading-4 ${error ? 'text-danger' : 'text-text-secondary'}`}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
});

export default Input;

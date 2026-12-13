import { forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';

const Select = forwardRef(function Select(
  { label, error, hint, id, options = [], className = '', children, ...props },
  ref
) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const descriptionId = `${selectId}-description`;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-[13px] font-semibold text-text-primary">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? descriptionId : undefined}
          className={`min-h-11 w-full appearance-none rounded-control border bg-surface px-3 pr-10 text-sm text-text-primary focus:border-focus ${error ? 'border-danger' : 'border-border'} ${className}`}
          {...props}
        >
          {children || options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
      </div>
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

export default Select;

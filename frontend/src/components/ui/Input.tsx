import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', id, ...rest }, ref) => {
    const inputId = id ?? label;
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-text-secondary">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`rounded-md border-[0.5px] bg-card px-3 py-2 text-sm text-text-primary
            placeholder:text-text-muted focus:outline-none focus:ring-2
            ${error ? 'border-danger focus:ring-danger/40' : 'border-border focus:ring-accent/40'}
            ${className}`}
          aria-invalid={Boolean(error)}
          {...rest}
        />
        {error && <span className="text-xs text-danger-badge-fg">{error}</span>}
      </div>
    );
  },
);

Input.displayName = 'Input';

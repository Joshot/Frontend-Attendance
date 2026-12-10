import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label className="block text-xs font-medium text-muted">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-control border border-hairline bg-surface text-ink placeholder:text-tertiary focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand transition-colors ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-[#B42318]">{error}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';

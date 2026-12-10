import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className = '', children, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label className="block text-xs font-medium text-muted">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-control border border-hairline bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand transition-colors ${className}`}
          {...props}
        >
          {children}
        </select>
        {error && <p className="text-xs text-[#B42318]">{error}</p>}
      </div>
    );
  },
);

Select.displayName = 'Select';

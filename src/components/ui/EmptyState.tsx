import React from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
}) => {
  return (
    <div className="py-12 px-6 text-center">
      <p className="text-2xl font-semibold tracking-tight text-tertiary select-none">
        —
      </p>
      <p className="mt-2 text-sm font-medium text-ink">{title}</p>
      {description && (
        <p className="mt-1 text-xs text-muted max-w-xs mx-auto">{description}</p>
      )}
    </div>
  );
};

import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({
  className = 'h-4 w-full',
}) => {
  return (
    <div
      className={`animate-pulse rounded-xl bg-ink/10 ${className}`}
      aria-hidden="true"
    />
  );
};

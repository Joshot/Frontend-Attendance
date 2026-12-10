import React from 'react';

export const CountBadge: React.FC<{ count: number }> = ({ count }) => {
  if (!count || count <= 0) return null;
  const label = count > 99 ? '99+' : String(count);

  return (
    <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#A62823] text-[#FFFEFC] text-[11px] font-semibold tabular-nums transition-transform duration-150">
      {label}
    </span>
  );
};

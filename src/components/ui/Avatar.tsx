import React from 'react';

export const Avatar: React.FC<{ name: string; size?: 'sm' | 'md' }> = ({
  name,
  size = 'md',
}) => {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');

  const sz = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';

  return (
    <div
      className={`${sz} rounded-full bg-brand/10 text-brand font-semibold flex items-center justify-center shrink-0 select-none`}
    >
      {initials || 'DG'}
    </div>
  );
};

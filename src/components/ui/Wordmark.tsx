import React from 'react';

interface WordmarkProps {
  variant?: 'on-light' | 'on-red';
  size?: 'sm' | 'md' | 'lg';
}

export const Wordmark: React.FC<WordmarkProps> = ({
  variant = 'on-light',
  size = 'md',
}) => {
  const sizeClass =
    size === 'lg'
      ? 'text-2xl md:text-3xl'
      : size === 'sm'
        ? 'text-sm'
        : 'text-base';

  const colorClass =
    variant === 'on-red' ? 'text-[#FFFEFC]' : 'text-[#A62823]';

  return (
    <span
      className={`font-semibold tracking-[-0.02em] select-none ${sizeClass} ${colorClass}`}
    >
      Dexa Group
    </span>
  );
};

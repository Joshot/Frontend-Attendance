import React from 'react';

interface WordmarkProps {
  variant?: 'on-light' | 'on-red';
  size?: 'sm' | 'md' | 'lg';
}

export const Wordmark: React.FC<WordmarkProps> = ({
  variant = 'on-light',
  size = 'md',
}) => {
  const heightClass =
    size === 'lg' ? 'h-10' : size === 'sm' ? 'h-5' : 'h-7';

  const src =
    variant === 'on-red'
      ? '/logo/logotulisanputih.jpg'
      : '/logo/logotulisanmerah.jpg';

  return (
    <img
      src={src}
      alt="Dexa Group"
      className={`${heightClass} w-auto object-contain select-none`}
      draggable={false}
    />
  );
};

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'on-red' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  children,
  disabled,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-control transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50 disabled:pointer-events-none';

  const sizes = {
    sm: 'min-h-[36px] px-3 text-xs',
    md: 'min-h-[44px] px-4 text-sm',
    lg: 'min-h-[48px] px-5 text-sm',
  };

  const variants = {
    primary: 'bg-brand hover:bg-brand-hover text-[#FFFEFC] shadow-card',
    secondary: 'bg-brand/10 hover:bg-brand/15 text-brand',
    ghost: 'bg-transparent hover:bg-black/5 text-ink',
    'on-red': 'bg-white/15 hover:bg-white/25 text-[#FFFEFC]',
    danger: 'bg-[#B42318] hover:bg-[#911C13] text-[#FFFEFC]',
  };

  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? 'Memproses...' : children}
    </button>
  );
};

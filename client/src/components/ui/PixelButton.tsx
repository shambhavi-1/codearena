import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger' | 'ghost' | 'success';
  size?: 'sm' | 'md' | 'lg';
  cooldown?: number;
}

const PixelButton: React.FC<PixelButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  cooldown,
  className,
  ...props 
}) => {
  const variants = {
    primary: 'bg-gold border-gold-dark hover:bg-gold-light',
    danger: 'bg-crimson border-crimson-dark text-white hover:bg-crimson/90',
    success: 'bg-green border-green-light text-white hover:bg-green/90',
    ghost: 'bg-cream border-gray-400 hover:bg-gray-100',
  };

  const sizes = {
    sm: 'py-1 px-2 text-[8px]',
    md: 'py-3 px-5 text-[10px]',
    lg: 'py-4 px-8 text-[12px]',
  };

  return (
    <button 
      className={cn(
        'pixel-btn flex items-center justify-center gap-2',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
      {cooldown && cooldown > 0 && (
        <span className="ml-1 opacity-70">({cooldown}s)</span>
      )}
    </button>
  );
};

export default PixelButton;

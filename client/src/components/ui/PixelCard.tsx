import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PixelCardProps {
  children: React.ReactNode;
  variant?: 'gold' | 'green' | 'sky' | 'crimson' | 'cream' | 'surface-2';
  shadow?: boolean;
  className?: string;
}

const PixelCard: React.FC<PixelCardProps> = ({ 
  children, 
  variant = 'surface-2', 
  shadow = true,
  className 
}) => {
  const variants = {
    gold: 'bg-gold-light border-gold-dark',
    green: 'bg-green-light border-green',
    sky: 'bg-sky border-sky-dark',
    crimson: 'bg-crimson border-crimson-dark',
    cream: 'bg-cream border-gold-dark',
    'surface-2': 'bg-surface-2 border-gold-dark',
  };

  return (
    <div className={cn(
      'pixel-card p-4',
      variants[variant],
      !shadow && 'shadow-none',
      className
    )}>
      {children}
    </div>
  );
};

export default PixelCard;

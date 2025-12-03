'use client';

import { HTMLAttributes, forwardRef } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outlined' | 'device';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, variant = 'default', padding = 'md', hoverable = false, className = '', ...props }, ref) => {
    const variants = {
      default: 'bg-white shadow-[0_0_15px_0_rgba(0,0,0,0.1)]',
      elevated: 'bg-white shadow-[0_0_25px_0_rgba(0,0,0,0.12)]',
      outlined: 'bg-white border border-gray-200',
      device: 'bg-white shadow-[0_0_15px_0_rgba(0,0,0,0.1)] overflow-hidden',
    };

    const paddings = {
      none: '',
      sm: 'p-4',
      md: 'p-5',
      lg: 'p-8',
    };

    const hoverStyles = hoverable
      ? 'transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_8px_30px_0_rgba(0,0,0,0.15)] cursor-pointer'
      : 'transition-shadow duration-200';

    return (
      <div
        ref={ref}
        className={`
          rounded-[15px]
          ${variants[variant]}
          ${paddings[padding]}
          ${hoverStyles}
          ${className}
        `}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export default Card;

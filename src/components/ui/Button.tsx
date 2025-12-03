'use client';

import { ButtonHTMLAttributes, forwardRef } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  fullWidth?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    fullWidth = false,
    className = '',
    disabled,
    ...props
  }, ref) => {
    const baseStyles = `
      inline-flex items-center justify-center
      font-bold uppercase tracking-wide
      transition-all duration-300 ease-out
      focus:outline-none focus:ring-2 focus:ring-offset-2
      disabled:opacity-50 disabled:cursor-not-allowed
      transform hover:-translate-y-0.5 active:translate-y-0
    `;

    const variants = {
      primary: `
        bg-[#FF0084] text-white
        hover:bg-[#D00072] hover:shadow-lg hover:shadow-pink-500/30
        focus:ring-[#FF0084]
        rounded-full
      `,
      secondary: `
        bg-[#1A1E47] text-white
        hover:bg-[#2a3060] hover:shadow-lg hover:shadow-navy-500/30
        focus:ring-[#1A1E47]
        rounded-full
      `,
      outline: `
        border-2 border-[#FF0084] text-[#FF0084] bg-transparent
        hover:bg-[#FF0084] hover:text-white hover:shadow-lg hover:shadow-pink-500/30
        focus:ring-[#FF0084]
        rounded-full
      `,
      ghost: `
        text-[#FF0084] bg-transparent
        hover:bg-pink-50
        focus:ring-[#FF0084]
        rounded-lg
      `,
      gradient: `
        bg-gradient-to-r from-[#FF0084] to-[#6F29D2] text-white
        hover:shadow-lg hover:shadow-pink-500/30
        focus:ring-[#FF0084]
        rounded-full
      `,
    };

    const sizes = {
      sm: 'px-5 py-2 text-xs',
      md: 'px-8 py-3 text-sm',
      lg: 'px-10 py-4 text-base',
    };

    return (
      <button
        ref={ref}
        className={`
          ${baseStyles}
          ${variants[variant]}
          ${sizes[size]}
          ${fullWidth ? 'w-full' : ''}
          ${className}
        `}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <svg
              className="animate-spin -ml-1 mr-2 h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Processing...
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;

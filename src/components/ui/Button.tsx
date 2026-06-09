import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'emerald' | 'danger' | 'ghost';
  isLoading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      isLoading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'inline-flex items-center justify-center transition-all duration-300 gap-2';
    
    let variantClasses = '';
    switch (variant) {
      case 'primary':
        variantClasses = 'btn-primary';
        break;
      case 'secondary':
        variantClasses = 'btn-secondary';
        break;
      case 'emerald':
        variantClasses = 'btn-emerald';
        break;
      case 'danger':
        variantClasses = 'bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-xl border-none shadow-[var(--shadow-glow-red)]';
        break;
      case 'ghost':
        variantClasses = 'text-[var(--color-peach)] hover:bg-[rgba(252,174,144,0.1)] py-2 px-4 rounded-xl border border-transparent';
        break;
    }

    const widthClass = fullWidth ? 'w-full' : '';
    const disabledClass = disabled || isLoading ? 'opacity-50 cursor-not-allowed transform-none' : '';

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseClasses} ${variantClasses} ${widthClass} ${disabledClass} ${className}`}
        {...props}
      >
        {isLoading && <Loader2 className="h-5 w-5 animate-spin" />}
        {!isLoading && leftIcon}
        {children}
        {!isLoading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';

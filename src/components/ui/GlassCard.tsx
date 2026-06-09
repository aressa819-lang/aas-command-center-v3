import React from 'react';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'red' | 'emerald';
  children: React.ReactNode;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  variant = 'default',
  children,
  className = '',
  ...props
}) => {
  let variantClass = 'glass-card';
  if (variant === 'red') variantClass = 'glass-card-red';
  if (variant === 'emerald') variantClass = 'glass-card-emerald';

  return (
    <div className={`${variantClass} ${className}`} {...props}>
      {children}
    </div>
  );
};

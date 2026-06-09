import React from 'react';
import { Loader2 } from 'lucide-react';

export const Loading: React.FC<{ message?: string; fullScreen?: boolean }> = ({ 
  message = 'Memuat data...', 
  fullScreen = false 
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center p-8 text-[var(--color-peach)] animate-fade-in">
      <div className="relative">
        <div className="absolute inset-0 rounded-full blur-md bg-[var(--color-peach)] opacity-20 animate-pulse-glow"></div>
        <Loader2 className="w-12 h-12 animate-spin relative z-10" />
      </div>
      <p className="mt-4 font-bold tracking-widest text-sm uppercase">{message}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-dark-navy)]/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
};

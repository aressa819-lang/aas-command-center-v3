'use client';

import React from 'react';
import { UserCheck } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';

export default function PassasiPage() {
  return (
    <main className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto animate-fade-in flex items-center justify-center">
      <GlassCard className="p-12 text-center max-w-lg">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-[var(--color-dark-navy)] border border-[var(--color-peach)] flex items-center justify-center shadow-[var(--shadow-glow-peach)]">
            <UserCheck className="w-10 h-10 text-[var(--color-peach)]" />
          </div>
        </div>
        <h1 className="text-2xl font-black text-white mb-4">PASSASI CONTROL</h1>
        <p className="text-[var(--color-gray-400)] leading-relaxed">
          Modul Passasi Control sedang dalam tahap integrasi dengan database. Fitur ini akan memungkinkan pencatatan Closing Baggage, Wheelchair, Sepeda, Surfboard, dan Prebook Meal.
        </p>
      </GlassCard>
    </main>
  );
}

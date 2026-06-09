'use client';

import React from 'react';
import { Luggage } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';

export default function BaggagePage() {
  return (
    <main className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto animate-fade-in flex items-center justify-center">
      <GlassCard className="p-12 text-center max-w-lg border-yellow-500/30">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-[var(--color-dark-navy)] border border-yellow-500 flex items-center justify-center shadow-[0_0_20px_rgba(234,179,8,0.3)]">
            <Luggage className="w-10 h-10 text-yellow-500" />
          </div>
        </div>
        <h1 className="text-2xl font-black text-white mb-4">BAGGAGE HANDLING</h1>
        <p className="text-[var(--color-gray-400)] leading-relaxed">
          Modul Baggage Handling (Departure/Arrival) sedang dalam tahap pengembangan. Fitur ini akan mencakup laporan Inbound, Transit, dan Summary temuan bagasi.
        </p>
      </GlassCard>
    </main>
  );
}

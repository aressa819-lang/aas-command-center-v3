'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Shield, KeyRound, User } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PORTALS } from '@/lib/constants';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetPortal = searchParams.get('portal') as 'PREPOST' | 'STAFF' | 'DASHBOARD' | null;
  
  const [idKaryawan, setIdKaryawan] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // If no portal specified, default to PREPOST or just generic login
  const portalKey = targetPortal || 'PREPOST';
  const portalInfo = PORTALS[portalKey];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idKaryawan || !pin) {
      toast.error('Mohon lengkapi ID dan PIN');
      return;
    }

    try {
      setIsLoading(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: idKaryawan,
          pin: pin,
          targetPortal: portalKey,
        }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success(`Selamat datang, ${data.user.nama}!`);
        
        // Redirect based on portal
        if (portalKey === 'PREPOST') router.push('/prepost');
        else if (portalKey === 'STAFF') router.push('/staff');
        else if (portalKey === 'DASHBOARD') router.push('/dashboard');
        else router.push('/');
      } else {
        toast.error(data.message || 'Login gagal');
      }
    } catch (err) {
      toast.error('Terjadi kesalahan pada server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md animate-fade-in z-10">
      <div className="glass-card p-8 shadow-2xl relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-[var(--color-aas-red)] opacity-20 blur-3xl rounded-full pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-[var(--color-peach)] opacity-10 blur-3xl rounded-full pointer-events-none"></div>

        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-[var(--color-dark-navy)] border-2 border-[var(--color-slate-blue)] flex items-center justify-center relative">
            <Shield className="w-8 h-8 text-[var(--color-peach)]" />
          </div>
        </div>

        <h2 className="text-2xl font-black text-center text-white tracking-widest mb-2">
          OTORISASI AKSES
        </h2>
        <p className="text-center text-[var(--color-peach)] text-sm mb-8 font-bold tracking-widest uppercase">
          Portal: {portalInfo?.label || 'AAS System'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="label flex items-center gap-2">
              <User className="w-4 h-4" /> ID KARYAWAN
            </label>
            <Input
              type="text"
              placeholder="Masukkan NIK/ID Karyawan"
              value={idKaryawan}
              onChange={(e) => setIdKaryawan(e.target.value)}
              required
              className="pl-4 py-3"
            />
          </div>

          <div>
            <label className="label flex items-center gap-2">
              <KeyRound className="w-4 h-4" /> PIN AKSES
            </label>
            <Input
              type="password"
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              required
              className="pl-4 py-3 tracking-widest text-lg font-mono"
              maxLength={6}
            />
          </div>

          <Button
            type="submit"
            fullWidth
            isLoading={isLoading}
            className="py-4 mt-4"
          >
            MASUK PORTAL
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 relative bg-gradient-to-br from-[var(--color-dark-navy)] to-[#0a1628]">
      <Suspense fallback={
        <div className="flex flex-col items-center justify-center text-[var(--color-peach)]">
          <div className="w-12 h-12 border-4 border-t-[var(--color-peach)] border-[var(--color-slate-blue)] rounded-full animate-spin"></div>
        </div>
      }>
        <LoginForm />
      </Suspense>
    </main>
  );
}

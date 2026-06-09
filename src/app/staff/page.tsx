'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plane, UserCheck, Luggage } from 'lucide-react';
import { Loading } from '@/components/ui/Loading';
import type { SessionUser } from '@/types';
import { STAFF_PORTALS } from '@/lib/constants';

export default function StaffPortalIndex() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.user) {
          const u = data.user as SessionUser;
          if (u.role !== 'STAFF' && !['DEPUTY', 'ADMIN'].includes(u.role)) {
            // Only staff or admin can access staff portal
            router.push('/login?portal=STAFF');
          } else {
            setUser(u);
          }
        } else {
          router.push('/login?portal=STAFF');
        }
      })
      .catch(() => router.push('/login?portal=STAFF'))
      .finally(() => setIsLoading(false));
  }, [router]);

  if (isLoading || !user) {
    return <Loading fullScreen message="Otentikasi Staff Portal..." />;
  }

  const renderIcon = (key: string) => {
    switch (key) {
      case 'AC_HANDLING': return <Plane className="w-8 h-8 text-[var(--color-emerald-light)]" />;
      case 'PASSASI': return <UserCheck className="w-8 h-8 text-[var(--color-peach)]" />;
      case 'BAGGAGE': return <Luggage className="w-8 h-8 text-yellow-500" />;
      default: return null;
    }
  };

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto animate-fade-in flex flex-col items-center justify-center">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-[var(--color-emerald-light)] tracking-wide mb-2">
          STAFF CHECKLIST
        </h1>
        <p className="text-[var(--color-gray-400)] text-lg">
          Silakan pilih area operasional yang akan dilaporkan
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
        {Object.values(STAFF_PORTALS).map((portal, index) => (
          <Link 
            key={portal.key} 
            href={portal.href}
            className="glass-card-emerald p-8 flex flex-col items-center text-center group"
            style={{ animationDelay: `${index * 150}ms` }}
          >
            <div className="w-20 h-20 rounded-full bg-[var(--color-dark-navy)] border border-[var(--color-slate-blue)] flex items-center justify-center mb-6 group-hover:border-[var(--color-emerald)] transition-colors group-hover:shadow-[var(--shadow-glow-emerald)]">
              {renderIcon(portal.key)}
            </div>
            <h2 className="text-xl font-bold mb-2 text-white group-hover:text-[var(--color-emerald)] transition-colors">{portal.label}</h2>
            <p className="text-sm text-[var(--color-gray-400)]">{portal.description}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}

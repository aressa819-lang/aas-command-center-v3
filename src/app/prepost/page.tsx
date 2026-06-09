'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClipboardList, CheckSquare, Edit, FileText } from 'lucide-react';
import { Loading } from '@/components/ui/Loading';
import type { SessionUser } from '@/types';
import { PreDutyTab } from '@/components/prepost/PreDutyTab';
import { PostDutyTab } from '@/components/prepost/PostDutyTab';
import { AdminEditTab } from '@/components/prepost/AdminEditTab';

type Tab = 'PRE' | 'POST' | 'EDIT' | 'REPORT';

export default function PrePostPortal() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('PRE');

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.user) {
          const u = data.user as SessionUser;
          // Check role access
          if (['STAFF'].includes(u.role)) {
            router.push('/login?portal=PREPOST');
          } else {
            setUser(u);
          }
        } else {
          router.push('/login?portal=PREPOST');
        }
      })
      .catch(() => router.push('/login?portal=PREPOST'))
      .finally(() => setIsLoading(false));
  }, [router]);

  if (isLoading || !user) {
    return <Loading fullScreen message="Otentikasi Portal..." />;
  }

  const isDeputy = ['DEPUTY', 'ADMIN'].includes(user.role);

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-[var(--color-peach)] tracking-wide">
          PORTAL MANAGEMENT
        </h1>
        <p className="text-[var(--color-gray-400)] mt-1">
          {user.role} • Station {user.station}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-[var(--color-slate-blue)] pb-4">
        <button
          onClick={() => setActiveTab('PRE')}
          className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-bold transition-all ${
            activeTab === 'PRE'
              ? 'bg-[var(--color-slate-blue)] text-[var(--color-peach)] border-b-2 border-[var(--color-peach)]'
              : 'text-[var(--color-gray-400)] hover:text-white hover:bg-[var(--color-dark-navy)]'
          }`}
        >
          <ClipboardList className="w-5 h-5" />
          Pre-Duty
        </button>
        <button
          onClick={() => setActiveTab('POST')}
          className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-bold transition-all ${
            activeTab === 'POST'
              ? 'bg-[var(--color-slate-blue)] text-[var(--color-peach)] border-b-2 border-[var(--color-peach)]'
              : 'text-[var(--color-gray-400)] hover:text-white hover:bg-[var(--color-dark-navy)]'
          }`}
        >
          <CheckSquare className="w-5 h-5" />
          Post-Duty
        </button>
        {isDeputy && (
          <button
            onClick={() => setActiveTab('EDIT')}
            className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-bold transition-all ${
              activeTab === 'EDIT'
                ? 'bg-[var(--color-slate-blue)] text-[var(--color-peach)] border-b-2 border-[var(--color-peach)]'
                : 'text-[var(--color-gray-400)] hover:text-white hover:bg-[var(--color-dark-navy)]'
            }`}
          >
            <Edit className="w-5 h-5" />
            Admin Edit
          </button>
        )}
        <button
          onClick={() => setActiveTab('REPORT')}
          className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-bold transition-all ${
            activeTab === 'REPORT'
              ? 'bg-[var(--color-slate-blue)] text-[var(--color-peach)] border-b-2 border-[var(--color-peach)]'
              : 'text-[var(--color-gray-400)] hover:text-white hover:bg-[var(--color-dark-navy)]'
          }`}
        >
          <FileText className="w-5 h-5" />
          Generate Report
        </button>
      </div>

      {/* Content */}
      <div className="relative">
        {activeTab === 'PRE' && <PreDutyTab user={user} />}
        {activeTab === 'POST' && <PostDutyTab user={user} />}
        {activeTab === 'EDIT' && isDeputy && <AdminEditTab user={user} />}
        {activeTab === 'REPORT' && (
          <div className="glass-card p-8 text-center text-[var(--color-gray-400)]">
            Fitur Generate Report sedang dalam pengembangan (Phase 3).
          </div>
        )}
      </div>
    </main>
  );
}

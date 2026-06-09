'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, TrendingUp, AlertTriangle } from 'lucide-react';
import { Loading } from '@/components/ui/Loading';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { GlassCard } from '@/components/ui/GlassCard';
import type { SessionUser, DashboardResponse } from '@/types';
import { getToday, getAchievementColor } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Dashboard state
  const [targetDate, setTargetDate] = useState(getToday());
  const [station, setStation] = useState('ALL');
  const [stations, setStations] = useState<string[]>(['ALL']);
  const [dashData, setDashData] = useState<DashboardResponse | null>(null);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.user) {
          const u = data.user as SessionUser;
          if (u.role === 'STAFF') router.push('/login?portal=DASHBOARD');
          else setUser(u);
        } else {
          router.push('/login?portal=DASHBOARD');
        }
      })
      .catch(() => router.push('/login?portal=DASHBOARD'))
      .finally(() => setIsLoading(false));
  }, [router]);

  useEffect(() => {
    if (user && targetDate) {
      // Fetch available stations
      fetch(`/api/dashboard/stations?targetDate=${targetDate}`)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setStations(['ALL', ...data.data]);
          }
        });
        
      // Fetch dashboard data
      setIsFetching(true);
      fetch(`/api/dashboard?targetDate=${targetDate}&station=${station}`)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setDashData(data);
          }
        })
        .finally(() => setIsFetching(false));
    }
  }, [user, targetDate, station]);

  if (isLoading || !user) return <Loading fullScreen />;

  return (
    <main className="min-h-screen p-4 md:p-8 w-full animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-yellow-500 tracking-wide">
            EXECUTIVE DASHBOARD
          </h1>
          <p className="text-[var(--color-gray-400)] mt-1">
            Pantauan Operasional Terpadu — Realtime Matrix
          </p>
        </div>
        
        <div className="flex gap-4">
          <Input 
            type="date" 
            value={targetDate} 
            onChange={e => setTargetDate(e.target.value)} 
            className="w-40 bg-[var(--color-dark-navy)] border-yellow-500/50 focus:border-yellow-500"
          />
          {['DEPUTY', 'ADMIN'].includes(user.role) && (
            <Select 
              value={station}
              onChange={e => setStation(e.target.value)}
              options={stations.map(s => ({ value: s, label: s === 'ALL' ? 'ALL STATIONS' : `Station ${s}` }))}
              className="w-48 bg-[var(--color-dark-navy)] border-yellow-500/50 focus:border-yellow-500"
            />
          )}
        </div>
      </div>

      {isFetching ? (
        <Loading message="Menyusun matriks dashboard..." />
      ) : dashData && dashData.customPoints && dashData.customPoints.length > 0 ? (
        <div className="space-y-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <GlassCard className="p-6 border-l-4 border-l-blue-500">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-500/20 rounded-xl"><BarChart3 className="w-8 h-8 text-blue-400" /></div>
                <div>
                  <p className="text-sm text-[var(--color-gray-400)] font-bold uppercase tracking-wider">Total Target</p>
                  <p className="text-3xl font-black text-white">
                    {Object.values(dashData.leaderTotalTargetMap || {}).reduce((a, b) => a + Number(b), 0).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
            </GlassCard>
            <GlassCard className="p-6 border-l-4 border-l-[var(--color-emerald)]">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[var(--color-emerald)]/20 rounded-xl"><TrendingUp className="w-8 h-8 text-[var(--color-emerald)]" /></div>
                <div>
                  <p className="text-sm text-[var(--color-gray-400)] font-bold uppercase tracking-wider">Total Realisasi</p>
                  <p className="text-3xl font-black text-white">
                    {Object.values(dashData.leaderMap || {}).reduce((a, b) => a + Number(b), 0).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
            </GlassCard>
            <GlassCard className="p-6 border-l-4 border-l-[var(--color-aas-red)]">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[var(--color-aas-red)]/20 rounded-xl"><AlertTriangle className="w-8 h-8 text-[var(--color-aas-red)]" /></div>
                <div>
                  <p className="text-sm text-[var(--color-gray-400)] font-bold uppercase tracking-wider">Tingkat Capaian</p>
                  <p className="text-3xl font-black text-white">
                    {(() => {
                      const tgt = Object.values(dashData.leaderTotalTargetMap || {}).reduce((a, b) => a + Number(b), 0);
                      const real = Object.values(dashData.leaderMap || {}).reduce((a, b) => a + Number(b), 0);
                      if (tgt === 0) return '100%';
                      return Math.min(100, Math.round((real / tgt) * 100)) + '%';
                    })()}
                  </p>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Matrix Table */}
          <GlassCard className="overflow-x-auto custom-scrollbar p-1">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="sticky left-0 z-20 bg-[var(--color-medium-navy)] shadow-[2px_0_5px_rgba(0,0,0,0.5)]">Divisi</th>
                  <th className="sticky left-[120px] z-20 bg-[var(--color-medium-navy)] shadow-[2px_0_5px_rgba(0,0,0,0.5)]">Control Point</th>
                  {dashData.columns.map(hr => (
                    <th key={hr} className="text-center">{hr}</th>
                  ))}
                  <th className="text-center border-l border-gray-700 bg-[rgba(26,44,73,0.9)] text-blue-400">Target</th>
                  <th className="text-center bg-[rgba(26,44,73,0.9)] text-yellow-400">Real</th>
                  <th className="text-center border-l border-gray-700 bg-[rgba(26,44,73,0.9)]">RCA / CAP</th>
                </tr>
              </thead>
              <tbody>
                {dashData.customPoints.map((cp, idx) => {
                  const mapKey = `${cp.div}_${cp.point}`;
                  const isProduksi = cp.div === 'PRODUKSI';
                  const isGeneral = cp.div === 'GENERAL';
                  
                  // Calculate totals
                  const totalTarget = dashData.leaderTotalTargetMap[mapKey] || 0;
                  const totalReal = Object.keys(dashData.leaderMap)
                    .filter(k => k.endsWith(`_${mapKey}`))
                    .reduce((sum, k) => sum + dashData.leaderMap[k], 0);
                  
                  const rcaCapText = dashData.deputyRcaMap[mapKey] 
                    ? `RCA: ${dashData.deputyRcaMap[mapKey]}\nCAP: ${dashData.deputyCapMap[mapKey] || '-'}`
                    : '-';

                  return (
                    <tr key={`${mapKey}-${idx}`}>
                      <td className="sticky left-0 z-10 bg-[var(--color-dark-navy)] font-bold text-xs">{cp.div}</td>
                      <td className="sticky left-[120px] z-10 bg-[var(--color-dark-navy)] text-xs border-r border-gray-700">{cp.point}</td>
                      
                      {dashData.columns.map(hr => {
                        const cellKey = `${hr}_${mapKey}`;
                        const target = dashData.leaderTargetMap[cellKey] || dashData.deputyHourlyTargetMap[cellKey] || 0;
                        const real = dashData.leaderMap[cellKey] || 0;
                        
                        let cellClass = '';
                        let cellText = '-';
                        
                        if (target > 0 || real > 0) {
                          if (isProduksi || isGeneral) {
                            cellText = String(target);
                            cellClass = 'font-bold text-blue-300 bg-blue-900/20 text-center';
                          } else {
                            cellText = `${real} / ${target}`;
                            cellClass = `${getAchievementColor(target, real)} font-bold text-center`;
                          }
                        } else if (dashData.deputyHourlyTargetMap[cellKey] > 0) {
                          cellText = `0 / ${dashData.deputyHourlyTargetMap[cellKey]}`;
                          cellClass = 'cell-red text-center';
                        }
                        
                        return <td key={cellKey} className={cellClass}>{cellText}</td>;
                      })}
                      
                      <td className="text-center font-bold text-blue-400 border-l border-gray-700 bg-blue-900/10">{totalTarget}</td>
                      <td className="text-center font-bold text-yellow-400 bg-yellow-900/10">
                        {isProduksi || isGeneral ? '-' : totalReal}
                      </td>
                      <td className="text-xs max-w-[200px] truncate hover:whitespace-normal hover:break-words cursor-pointer border-l border-gray-700 bg-gray-900/50 px-4 py-2" title={rcaCapText}>
                        {rcaCapText}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </GlassCard>
        </div>
      ) : (
        <div className="glass-card p-12 text-center text-[var(--color-gray-400)]">
          <div className="w-16 h-16 rounded-full bg-[var(--color-slate-blue)] flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Belum Ada Data Dashboard</h3>
          <p>Silakan isi target Pre-Duty terlebih dahulu untuk tanggal {targetDate}</p>
        </div>
      )}
    </main>
  );
}

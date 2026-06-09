import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import type { SessionUser } from '@/types';
import { getToday } from '@/lib/constants';

export const PostDutyTab: React.FC<{ user: SessionUser }> = ({ user }) => {
  const [tanggal, setTanggal] = useState(getToday());
  const [pendingList, setPendingList] = useState<{idRef: string, label: string}[]>([]);
  const [selectedIdRef, setSelectedIdRef] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    if (tanggal) {
      setIsFetching(true);
      fetch(`/api/post-duty/pending?tanggal=${tanggal}&station=${user.station}`)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setPendingList(data.data || []);
          }
        })
        .finally(() => setIsFetching(false));
    }
  }, [tanggal, user.station]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIdRef) return toast.error('Pilih data pending terlebih dahulu');
    
    // ... similar implementation for Post Duty Update ...
    toast.success('Data Post-Duty berhasil diselesaikan (MOCK)');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="section-header">Pilih Data Pending (PRE)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input 
            type="date" 
            label="Tanggal Target" 
            value={tanggal} 
            onChange={e => setTanggal(e.target.value)} 
          />
          <div className="w-full mb-4">
            <label className="label">Pilih Data Pre-Duty {isFetching && <span className="text-yellow-500 lowercase ml-2 animate-pulse">loading...</span>}</label>
            <select 
              className="select-field"
              value={selectedIdRef}
              onChange={e => setSelectedIdRef(e.target.value)}
              required
            >
              <option value="" disabled>-- Pilih Data Pending --</option>
              {pendingList.map(p => (
                <option key={p.idRef} value={p.idRef} className="bg-[var(--color-dark-navy)]">{p.label}</option>
              ))}
            </select>
          </div>
        </div>
      </GlassCard>

      {selectedIdRef && (
        <GlassCard className="p-6 border-[var(--color-aas-red)]">
          <h3 className="section-header text-[var(--color-aas-red)]">Update Realisasi & RCA/CAP</h3>
          <div className="text-center text-[var(--color-gray-400)] py-12 border-2 border-dashed border-[var(--color-slate-blue)] rounded-xl">
            Tabel input realisasi, RCA, dan CAP dinamis akan dirender di sini berdasarkan ID Ref yang dipilih.
          </div>
          
          <div className="mt-6 flex justify-end">
            <Button type="submit" variant="primary" isLoading={isLoading} className="w-full md:w-auto">
              SELESAIKAN POST-DUTY
            </Button>
          </div>
        </GlassCard>
      )}
    </form>
  );
};

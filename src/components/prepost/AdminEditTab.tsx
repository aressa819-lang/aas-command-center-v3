import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import type { SessionUser } from '@/types';
import { getToday } from '@/lib/constants';

export const AdminEditTab: React.FC<{ user: SessionUser }> = ({ user }) => {
  const [tanggal, setTanggal] = useState(getToday());
  const [editList, setEditList] = useState<{idRef: string, label: string, status: string}[]>([]);
  const [selectedIdRef, setSelectedIdRef] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (tanggal) {
      fetch(`/api/admin-edit?tanggal=${tanggal}&station=${user.station}`)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setEditList(data.data || []);
          }
        });
    }
  }, [tanggal, user.station]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIdRef) return toast.error('Pilih data edit terlebih dahulu');
    toast.success('Data revisi berhasil disimpan (MOCK)');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="section-header text-yellow-500 border-yellow-500/30">Pilih Data Revisi</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input 
            type="date" 
            label="Tanggal Data" 
            value={tanggal} 
            onChange={e => setTanggal(e.target.value)} 
          />
          <div className="w-full mb-4">
            <label className="label text-yellow-500">Pilih Data Leader/KK</label>
            <select 
              className="select-field border-yellow-500/50 focus:border-yellow-500"
              value={selectedIdRef}
              onChange={e => setSelectedIdRef(e.target.value)}
              required
            >
              <option value="" disabled>-- Pilih Data Edit --</option>
              {editList.map(p => (
                <option key={p.idRef} value={p.idRef} className="bg-[var(--color-dark-navy)]">{p.label}</option>
              ))}
            </select>
          </div>
        </div>
      </GlassCard>

      {selectedIdRef && (
        <GlassCard className="p-6 border-yellow-500/30">
          <h3 className="section-header text-yellow-500">Edit Realisasi Data</h3>
          <div className="text-center text-[var(--color-gray-400)] py-12 border-2 border-dashed border-yellow-500/30 rounded-xl">
            Tabel edit target dan realisasi akan dirender di sini. Hanya field yang diubah yang akan dikirim ke server.
          </div>
          
          <div className="mt-6 flex justify-end">
            <Button type="submit" variant="secondary" isLoading={isLoading} className="w-full md:w-auto border-yellow-500/50 text-yellow-500 hover:border-yellow-500 hover:shadow-[0_0_15px_rgba(234,179,8,0.3)]">
              SIMPAN REVISI
            </Button>
          </div>
        </GlassCard>
      )}
    </form>
  );
};

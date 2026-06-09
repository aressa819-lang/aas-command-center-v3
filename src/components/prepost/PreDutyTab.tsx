import React, { useState } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import type { SessionUser } from '@/types';
import { getToday, HOURS } from '@/lib/constants';

export const PreDutyTab: React.FC<{ user: SessionUser }> = ({ user }) => {
  const [tanggal, setTanggal] = useState(getToday());
  const [shift, setShift] = useState('1');
  const [jam, setJam] = useState('07:00');
  const [isLoading, setIsLoading] = useState(false);
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);

  const isDeputy = ['DEPUTY', 'ADMIN'].includes(user.role);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      
      // Upload evidence if exists
      let evidenceUrl = '';
      if (evidenceFile) {
        const formData = new FormData();
        formData.append('file', evidenceFile);
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
        const uploadData = await uploadRes.json();
        if (uploadData.success) {
          evidenceUrl = uploadData.url;
        }
      }

      // Submit data
      const payload = {
        role: user.role,
        tanggal,
        shift,
        station: user.station,
        userId: user.id,
        jam: isDeputy ? jam : undefined,
        data: [
          // Dummy data for now
          { divisi: 'PRODUKSI', point: 'A/C Handling', target: 5, satuan: 'Flight' },
          { divisi: 'PRODUKSI', point: 'Passasi', target: 5, satuan: 'Flight' }
        ],
        evidenceUrl
      };

      const res = await fetch('/api/pre-duty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (data.success) {
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error('Gagal mengirim data');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="p-6">
          <h3 className="section-header">Informasi Pre-Duty</h3>
          <Input 
            type="date" 
            label="Tanggal" 
            value={tanggal} 
            onChange={e => setTanggal(e.target.value)} 
            required 
          />
          <Select 
            label="Shift" 
            value={shift} 
            onChange={e => setShift(e.target.value)}
            options={[
              { value: '1', label: 'Shift 1' },
              { value: '2', label: 'Shift 2' },
              { value: '3', label: 'Shift 3' }
            ]}
          />
          {isDeputy && (
            <Select 
              label="Jam Target" 
              value={jam} 
              onChange={e => setJam(e.target.value)}
              options={HOURS.map(h => ({ value: h, label: h }))}
            />
          )}
        </GlassCard>

        <GlassCard className="p-6 md:col-span-2">
          <h3 className="section-header">Form Pengisian Target</h3>
          <div className="text-center text-[var(--color-gray-400)] py-12 border-2 border-dashed border-[var(--color-slate-blue)] rounded-xl">
            Tabel input target dinamis akan dirender di sini berdasarkan Role.
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-6">
        <h3 className="section-header">Upload Evidence</h3>
        <input 
          type="file" 
          accept="image/*"
          onChange={e => setEvidenceFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-[var(--color-gray-400)] file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[var(--color-slate-blue)] file:text-[var(--color-peach)] hover:file:bg-[var(--color-medium-navy)]"
        />
      </GlassCard>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isLoading} className="w-full md:w-auto">
          SIMPAN PRE-DUTY
        </Button>
      </div>
    </form>
  );
};

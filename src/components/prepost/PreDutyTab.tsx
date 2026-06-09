import React, { useState } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import type { SessionUser } from '@/types';
import { HOURS, CONTROL_POINTS_DEPUTY } from '@/lib/constants';
import { getToday } from '@/lib/utils';

export const PreDutyTab: React.FC<{ user: SessionUser }> = ({ user }) => {
  const [tanggal, setTanggal] = useState(getToday());
  const [shift, setShift] = useState('1');
  const [jam, setJam] = useState('07:00');
  const [isLoading, setIsLoading] = useState(false);
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  
  // State for control point targets
  const [targetData, setTargetData] = useState<Record<string, number>>({});

  const isDeputy = ['DEPUTY', 'ADMIN'].includes(user.role);
  
  // Group control points by divisi
  const groupedPoints = CONTROL_POINTS_DEPUTY.reduce((acc, curr) => {
    if (!acc[curr.div]) acc[curr.div] = [];
    acc[curr.div].push(curr);
    return acc;
  }, {} as Record<string, typeof CONTROL_POINTS_DEPUTY>);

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

      // Format data based on state
      const formattedData = CONTROL_POINTS_DEPUTY.map(cp => ({
        divisi: cp.div,
        point: cp.point,
        target: targetData[cp.point] || 0,
        satuan: cp.satuan
      })).filter(d => d.target > 0); // Only send filled targets to save space

      const payload = {
        role: user.role,
        tanggal,
        shift,
        station: user.station,
        userId: user.id,
        jam: isDeputy ? jam : undefined,
        data: formattedData,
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
        setTargetData({}); // Reset on success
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
        <GlassCard className="p-6 md:col-span-1 h-fit sticky top-20">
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
          
          <div className="space-y-8">
            {Object.keys(groupedPoints).map(divisi => (
              <div key={divisi} className="space-y-2">
                <h4 className="font-black text-sm tracking-widest text-[var(--color-peach)] uppercase border-b border-[var(--color-slate-blue)] pb-2 mb-4">{divisi}</h4>
                <div className="grid grid-cols-1 gap-2">
                  {groupedPoints[divisi].map(cp => (
                    <div key={cp.point} className="flex items-center justify-between bg-[rgba(26,44,73,0.3)] p-3 rounded-lg hover:bg-[rgba(26,44,73,0.6)] transition-colors">
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-white uppercase tracking-wide">{cp.point}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-[var(--color-gray-400)]">{cp.satuan}</span>
                        <input
                          type="number"
                          min="0"
                          value={targetData[cp.point] || ''}
                          onChange={(e) => setTargetData({...targetData, [cp.point]: Number(e.target.value)})}
                          className="w-24 bg-[var(--color-dark-navy)] border border-[var(--color-slate-blue)] focus:border-[var(--color-peach)] rounded-lg px-3 py-2 text-white font-mono text-center outline-none transition-all"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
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

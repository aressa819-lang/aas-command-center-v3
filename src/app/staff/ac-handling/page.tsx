'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlaneTakeoff, PlaneLanding } from 'lucide-react';
import { toast } from 'sonner';
import { Loading } from '@/components/ui/Loading';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import type { SessionUser } from '@/types';
import { getToday, AIRLINES, EQUIPMENT_KEYS, EQUIPMENT_LABELS, KOMPONEN_KEYS, KOMPONEN_LABELS } from '@/lib/constants';
import { generateFlightId } from '@/lib/utils';

type Tab = 'PRE' | 'POST';

export default function AcHandlingPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('PRE');
  
  // Form State
  const [date, setDate] = useState(getToday());
  const [airline, setAirline] = useState('JT');
  const [flightNo, setFlightNo] = useState('');
  const [registrasi, setRegistrasi] = useState('');
  const [statusFlight, setStatusFlight] = useState('ARRIVAL');
  const [eta, setEta] = useState('');
  const [etd, setEtd] = useState('');
  const [areaTugas, setAreaTugas] = useState('');
  
  // Equipment Request
  const [eqRequest, setEqRequest] = useState(
    EQUIPMENT_KEYS.reduce((acc, key) => ({ ...acc, [key]: 0 }), {}) as Record<string, number>
  );

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.user) setUser(data.user);
        else router.push('/login?portal=STAFF');
      })
      .catch(() => router.push('/login?portal=STAFF'))
      .finally(() => setIsLoading(false));
  }, [router]);

  const handlePreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const flightId = generateFlightId(date, airline, flightNo, user.station);
    
    const payload = {
      flightId,
      staffId: user.id,
      staffName: user.nama,
      date,
      airline,
      flightNo,
      station: user.station,
      registrasi,
      statusFlight,
      eta,
      etd,
      equipmentRequest: eqRequest,
      komponenRequest: {}, // Simplified
      preBriefing: '',
      areaTugas
    };

    try {
      const res = await fetch('/api/staff/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message);
        setActiveTab('POST');
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error('Gagal mengirim laporan pre-flight');
    }
  };

  if (isLoading || !user) return <Loading fullScreen />;

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-[var(--color-emerald-light)] tracking-wide">
          A/C HANDLING
        </h1>
        <p className="text-[var(--color-gray-400)] mt-1">
          {user.nama} • {user.role} • Station {user.station}
        </p>
      </div>

      <div className="flex gap-2 mb-6 border-b border-[var(--color-slate-blue)] pb-4">
        <button
          onClick={() => setActiveTab('PRE')}
          className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-bold transition-all ${
            activeTab === 'PRE'
              ? 'bg-[var(--color-slate-blue)] text-[var(--color-emerald)] border-b-2 border-[var(--color-emerald)]'
              : 'text-[var(--color-gray-400)] hover:text-white hover:bg-[var(--color-dark-navy)]'
          }`}
        >
          <PlaneTakeoff className="w-5 h-5" />
          Pre-Flight
        </button>
        <button
          onClick={() => setActiveTab('POST')}
          className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-bold transition-all ${
            activeTab === 'POST'
              ? 'bg-[var(--color-slate-blue)] text-[var(--color-emerald)] border-b-2 border-[var(--color-emerald)]'
              : 'text-[var(--color-gray-400)] hover:text-white hover:bg-[var(--color-dark-navy)]'
          }`}
        >
          <PlaneLanding className="w-5 h-5" />
          Post-Flight
        </button>
      </div>

      {activeTab === 'PRE' && (
        <form onSubmit={handlePreSubmit} className="space-y-6">
          <GlassCard variant="emerald" className="p-6">
            <h3 className="section-header text-[var(--color-emerald)]">Flight Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input type="date" label="Tanggal" value={date} onChange={e => setDate(e.target.value)} required />
              <Select 
                label="Airline" 
                value={airline} 
                onChange={e => setAirline(e.target.value)}
                options={AIRLINES.map(a => ({ value: a, label: a }))}
              />
              <Input label="Flight Number" value={flightNo} onChange={e => setFlightNo(e.target.value)} required placeholder="Misal: 204" />
              <Input label="Registrasi Pesawat" value={registrasi} onChange={e => setRegistrasi(e.target.value)} required placeholder="PK-..." />
              <Select 
                label="Status Penerbangan" 
                value={statusFlight} 
                onChange={e => setStatusFlight(e.target.value)}
                options={[
                  { value: 'ARRIVAL', label: 'Arrival' },
                  { value: 'DEPARTURE', label: 'Departure' },
                  { value: 'TRANSIT', label: 'Transit' }
                ]}
              />
              <Input label="Area Tugas (Gate/Parking)" value={areaTugas} onChange={e => setAreaTugas(e.target.value)} required />
              
              {['ARRIVAL', 'TRANSIT'].includes(statusFlight) && (
                <Input type="time" label="ETA" value={eta} onChange={e => setEta(e.target.value)} required />
              )}
              {['DEPARTURE', 'TRANSIT'].includes(statusFlight) && (
                <Input type="time" label="ETD" value={etd} onChange={e => setEtd(e.target.value)} required />
              )}
            </div>
          </GlassCard>

          <GlassCard variant="emerald" className="p-6">
            <h3 className="section-header text-[var(--color-emerald)]">Request Equipment</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {EQUIPMENT_KEYS.map(key => (
                <div key={key}>
                  <label className="label text-[10px] truncate">{EQUIPMENT_LABELS[key]}</label>
                  <Input 
                    type="number" 
                    min="0" 
                    value={eqRequest[key] || ''} 
                    onChange={e => setEqRequest({...eqRequest, [key]: Number(e.target.value)})} 
                    className="py-2"
                  />
                </div>
              ))}
            </div>
          </GlassCard>

          <Button type="submit" variant="emerald" fullWidth>KIRIM PRE-FLIGHT</Button>
        </form>
      )}

      {activeTab === 'POST' && (
        <GlassCard variant="emerald" className="p-6 text-center">
          <h3 className="section-header text-[var(--color-emerald)]">Post-Flight Checklist</h3>
          <p className="text-[var(--color-gray-400)] py-12">Fitur Post-Flight akan mengambil data pending Pre-Flight dari database. Silakan gunakan tab Pre-Flight untuk testing.</p>
        </GlassCard>
      )}
    </main>
  );
}

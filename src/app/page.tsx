'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { PORTALS, ROLES, AREAS } from '@/lib/constants';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    id: '', nama: '', station: 'CGK', role: 'ADMIN', area: 'ALL', pin: '123456'
  });

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const res = await fetch('/api/users/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success(data.message);
        setIsModalOpen(false);
        setFormData({ id: '', nama: '', station: 'CGK', role: 'ADMIN', area: 'ALL', pin: '123456' });
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error('Gagal menghubungi server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background glowing effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[rgba(171,30,37,0.15)] rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[rgba(252,174,144,0.1)] rounded-full blur-[100px] pointer-events-none"></div>

      {/* Utility Create User Icon */}
      <button 
        onClick={() => setIsModalOpen(true)}
        className="absolute top-6 right-6 p-3 bg-[var(--color-dark-navy)] border border-[var(--color-slate-blue)] hover:border-[var(--color-peach)] rounded-full text-[var(--color-gray-400)] hover:text-[var(--color-peach)] hover:shadow-[var(--shadow-glow-peach)] transition-all z-20 group"
        title="Setup User / Tambah Karyawan"
      >
        <UserPlus className="w-5 h-5 group-hover:scale-110 transition-transform" />
      </button>

      <div className="z-10 w-full max-w-4xl animate-fade-in text-center">
        <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-[var(--color-peach)]">
          AAS COMMAND CENTER
        </h1>
        <p className="text-[var(--color-gray-400)] mb-12 max-w-2xl mx-auto text-lg">
          Sistem Laporan Operasional dan Checklist Penanganan Terpadu
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.values(PORTALS).map((portal, index) => (
            <Link 
              key={portal.key} 
              href={portal.href}
              className="glass-card p-8 flex flex-col items-center text-center group"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="w-16 h-16 rounded-full bg-[var(--color-dark-navy)] border border-[var(--color-slate-blue)] flex items-center justify-center mb-6 group-hover:border-[var(--color-peach)] transition-colors group-hover:shadow-[var(--shadow-glow-peach)]">
                {portal.key === 'PREPOST' && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-peach)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect><path d="M12 11h4"></path><path d="M12 16h4"></path><path d="M8 11h.01"></path><path d="M8 16h.01"></path></svg>
                )}
                {portal.key === 'STAFF' && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-emerald-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                )}
                {portal.key === 'DASHBOARD' && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-yellow)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
                )}
              </div>
              <h2 className="text-xl font-bold mb-2 text-white group-hover:text-[var(--color-peach)] transition-colors">{portal.label}</h2>
              <p className="text-sm text-[var(--color-gray-400)]">{portal.description}</p>
            </Link>
          ))}
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Quick Setup: Buat User Baru"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <Input 
            label="ID Karyawan (NIK)" 
            value={formData.id} 
            onChange={e => setFormData({...formData, id: e.target.value})} 
            required 
          />
          <Input 
            label="Nama Lengkap" 
            value={formData.nama} 
            onChange={e => setFormData({...formData, nama: e.target.value})} 
            required 
          />
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Station" 
              value={formData.station} 
              onChange={e => setFormData({...formData, station: e.target.value.toUpperCase()})} 
              required 
            />
            <Select 
              label="Role" 
              value={formData.role} 
              onChange={e => setFormData({...formData, role: e.target.value})}
              options={ROLES.map(r => ({ value: r, label: r }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select 
              label="Area Tugas" 
              value={formData.area} 
              onChange={e => setFormData({...formData, area: e.target.value})}
              options={AREAS.map(a => ({ value: a, label: a }))}
            />
            <Input 
              label="PIN Akses (Minimal 4 digit)" 
              type="password"
              value={formData.pin} 
              onChange={e => setFormData({...formData, pin: e.target.value})} 
              required 
            />
          </div>
          <div className="pt-4 border-t border-[var(--color-slate-blue)] flex justify-end gap-2 mt-6">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button type="submit" isLoading={isLoading}>BUAT USER</Button>
          </div>
        </form>
      </Modal>
    </main>
  );
}

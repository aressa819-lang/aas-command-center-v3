'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Loading } from '@/components/ui/Loading';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { GlassCard } from '@/components/ui/GlassCard';
import { Modal } from '@/components/ui/Modal';
import type { SessionUser, Employee } from '@/types';
import { ROLES, AREAS } from '@/lib/constants';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    id: '', nama: '', station: 'CGK', role: 'STAFF', area: 'ALL', pin: '1234'
  });

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.user) {
          const u = data.user as SessionUser;
          if (!['ADMIN', 'DEPUTY'].includes(u.role)) router.push('/');
          else setUser(u);
        } else {
          router.push('/');
        }
      })
      .catch(() => router.push('/'))
      .finally(() => setIsLoading(false));
  }, [router]);

  useEffect(() => {
    if (user) fetchEmployees();
  }, [user]);

  const fetchEmployees = () => {
    setIsFetching(true);
    fetch('/api/users')
      .then(res => res.json())
      .then(data => {
        if (data.success) setEmployees(data.data);
      })
      .finally(() => setIsFetching(false));
  };

  const openModal = (emp?: Employee) => {
    if (emp) {
      setEditingEmp(emp);
      setFormData({
        id: emp.id,
        nama: emp.nama,
        station: emp.station,
        role: emp.role,
        area: emp.area,
        pin: '' // don't show existing pin
      });
    } else {
      setEditingEmp(null);
      setFormData({ id: '', nama: '', station: 'CGK', role: 'STAFF', area: 'ALL', pin: '1234' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingEmp ? 'PUT' : 'POST';
    
    try {
      const res = await fetch('/api/users', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success(data.message);
        setIsModalOpen(false);
        fetchEmployees();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error('Terjadi kesalahan server');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus karyawan ini? (Tindakan ini tidak dapat dibatalkan)')) return;
    
    try {
      const res = await fetch('/api/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success(data.message);
        fetchEmployees();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error('Gagal menghapus karyawan');
    }
  };

  if (isLoading || !user) return <Loading fullScreen />;

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-wide flex items-center gap-3">
            <Users className="w-8 h-8 text-[var(--color-peach)]" />
            USER MANAGEMENT
          </h1>
          <p className="text-[var(--color-gray-400)] mt-1">Kelola data karyawan dan akses portal AAS</p>
        </div>
        <Button onClick={() => openModal()} leftIcon={<Plus className="w-5 h-5" />}>
          TAMBAH KARYAWAN
        </Button>
      </div>

      <GlassCard className="overflow-x-auto custom-scrollbar p-1">
        {isFetching ? (
          <div className="p-12"><Loading message="Memuat data..." /></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Lengkap</th>
                <th>Station</th>
                <th>Role</th>
                <th>Area</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {employees.map(emp => (
                <tr key={emp.id}>
                  <td className="font-mono">{emp.id}</td>
                  <td className="font-bold">{emp.nama}</td>
                  <td>{emp.station}</td>
                  <td>
                    <span className="px-2 py-1 bg-[rgba(55,67,93,0.5)] rounded-md text-xs font-bold text-[var(--color-peach)]">
                      {emp.role}
                    </span>
                  </td>
                  <td>{emp.area}</td>
                  <td className="text-right space-x-2">
                    <button 
                      onClick={() => openModal(emp)}
                      className="p-2 bg-[var(--color-slate-blue)] hover:bg-[var(--color-peach)] hover:text-[var(--color-dark-navy)] text-white rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {user.id !== emp.id && (
                      <button 
                        onClick={() => handleDelete(emp.id)}
                        className="p-2 bg-[rgba(171,30,37,0.2)] hover:bg-[var(--color-aas-red)] text-[var(--color-aas-red)] hover:text-white rounded-lg transition-colors"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-[var(--color-gray-400)]">Belum ada data karyawan</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </GlassCard>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editingEmp ? 'Edit Data Karyawan' : 'Tambah Karyawan Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="ID Karyawan (NIK)" 
            value={formData.id} 
            onChange={e => setFormData({...formData, id: e.target.value})} 
            required 
            disabled={!!editingEmp}
          />
          <Input 
            label="Nama Lengkap" 
            value={formData.nama} 
            onChange={e => setFormData({...formData, nama: e.target.value})} 
            required 
          />
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Station (Misal: CGK)" 
              value={formData.station} 
              onChange={e => setFormData({...formData, station: e.target.value})} 
              required 
            />
            <Select 
              label="Role" 
              value={formData.role} 
              onChange={e => setFormData({...formData, role: e.target.value})}
              options={ROLES.map(r => ({ value: r, label: r }))}
            />
          </div>
          <Select 
            label="Area Tugas" 
            value={formData.area} 
            onChange={e => setFormData({...formData, area: e.target.value})}
            options={AREAS.map(a => ({ value: a, label: a }))}
          />
          {!editingEmp && (
            <Input 
              label="PIN Akses (4-6 digit angka)" 
              value={formData.pin} 
              onChange={e => setFormData({...formData, pin: e.target.value})} 
              required 
              maxLength={6}
            />
          )}
          <div className="pt-4 border-t border-[var(--color-slate-blue)] flex justify-end gap-2 mt-6">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button type="submit">SIMPAN DATA</Button>
          </div>
        </form>
      </Modal>
    </main>
  );
}

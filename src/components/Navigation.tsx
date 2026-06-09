'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { LogOut, User, Home, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import type { SessionUser } from '@/types';

export const Navigation: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    // Only fetch user if we are not on the login or home page
    if (pathname !== '/' && pathname !== '/login') {
      fetch('/api/auth/me')
        .then(res => res.json())
        .then(data => {
          if (data.success && data.user) {
            setUser(data.user);
          } else {
            // Unauthenticated
            router.push('/login');
          }
        })
        .catch(console.error);
    }
  }, [pathname, router]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      const data = await res.json();
      
      if (data.success) {
        setUser(null);
        toast.success(data.message);
        router.push('/');
      } else {
        toast.error('Gagal logout');
      }
    } catch (error) {
      toast.error('Terjadi kesalahan');
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Don't show nav on landing page or login
  if (pathname === '/' || pathname === '/login') return null;

  const isStaffPortal = pathname.startsWith('/staff');
  const homeLink = isStaffPortal ? '/staff' : '/';

  return (
    <nav className="sticky top-0 z-40 w-full bg-[var(--color-dark-navy)]/80 backdrop-blur-md border-b border-[var(--color-slate-blue)] shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Home Link */}
          <div className="flex items-center">
            <Link 
              href={homeLink} 
              className="flex items-center gap-2 group"
            >
              {isStaffPortal && pathname !== '/staff' ? (
                <ArrowLeft className="w-5 h-5 text-[var(--color-peach)] group-hover:-translate-x-1 transition-transform" />
              ) : (
                <Home className="w-5 h-5 text-[var(--color-peach)] group-hover:scale-110 transition-transform" />
              )}
              <span className="font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white to-[var(--color-gray-400)] hidden sm:block">
                AAS COMMAND CENTER
              </span>
              <span className="font-bold tracking-widest text-white sm:hidden">
                AAS CC
              </span>
            </Link>
          </div>

          {/* User Info & Logout */}
          {user && (
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-sm font-bold text-white">{user.nama}</span>
                <span className="text-xs text-[var(--color-peach)]">
                  {user.role} • {user.station}
                </span>
              </div>
              
              <div className="w-8 h-8 rounded-full bg-[var(--color-slate-blue)] border border-[var(--color-peach)] flex items-center justify-center text-white">
                <User className="w-4 h-4" />
              </div>

              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="ml-2 p-2 rounded-lg bg-[rgba(171,30,37,0.1)] text-[var(--color-aas-red)] hover:bg-[var(--color-aas-red)] hover:text-white transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

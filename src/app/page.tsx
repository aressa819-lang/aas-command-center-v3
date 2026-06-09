import Link from 'next/link';
import { PORTALS } from '@/lib/constants';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background glowing effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[rgba(171,30,37,0.15)] rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[rgba(252,174,144,0.1)] rounded-full blur-[100px] pointer-events-none"></div>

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
    </main>
  );
}

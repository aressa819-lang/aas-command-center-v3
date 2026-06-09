import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import { Navigation } from '@/components/Navigation';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AAS Command Center v3.0',
  description: 'Sistem Laporan Pre-Duty, Post-Duty, dan Checklist Staff AAS',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className={inter.className}>
        <Toaster position="top-center" richColors theme="dark" />
        <Navigation />
        {children}
      </body>
    </html>
  );
}

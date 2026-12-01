// src/app/layout.tsx
// Root layout - dibungkus SessionProvider NextAuth

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import SessionProviderWrapper from '@/components/SessionProviderWrapper';
import BootstrapClient from '@/components/BootstrapClient';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Si Pandu - Sistem Bank Sampah PKK',
  description: 'Sistem Informasi Pengelolaan Bank Sampah dan Tabungan Kas Warga PKK',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"
          rel="stylesheet"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={inter.className} style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}>
        <SessionProviderWrapper>
          <BootstrapClient />
          {children}
        </SessionProviderWrapper>
      </body>
    </html>
  );
}

'use client';
// src/components/SessionProviderWrapper.tsx
// Wrapper untuk NextAuth SessionProvider (harus client component)

import { SessionProvider } from 'next-auth/react';

export default function SessionProviderWrapper({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}

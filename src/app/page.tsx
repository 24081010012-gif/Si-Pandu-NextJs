// src/app/page.tsx
// Halaman root "/" — redirect otomatis ke /dashboard atau /login

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export default async function RootPage() {
  const session = await auth();
  if (session) {
    redirect('/dashboard');
  } else {
    redirect('/login');
  }
}

// src/app/api/auth/[...nextauth]/route.ts
// Endpoint autentikasi NextAuth v5

import { handlers } from '@/lib/auth';

export const { GET, POST } = handlers;

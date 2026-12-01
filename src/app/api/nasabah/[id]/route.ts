// src/app/api/nasabah/[id]/route.ts
// DELETE /api/nasabah/[id] - Hapus nasabah
// GET    /api/nasabah/[id] - Detail nasabah

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: idStr } = await params;
  const id = parseInt(idStr);
  if (isNaN(id)) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 });

  try {
    await prisma.nasabah.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Nasabah berhasil dihapus' });
  } catch {
    return NextResponse.json({ error: 'Nasabah tidak ditemukan' }, { status: 404 });
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: idStr } = await params;
  const id = parseInt(idStr);
  const nasabah = await prisma.nasabah.findUnique({
    where: { id },
    include: {
      transaksi: {
        orderBy: { tanggal: 'desc' },
        take: 20,
        include: { kategori: true },
      },
      penarikan: { orderBy: { tanggal: 'desc' }, take: 20 },
    },
  });

  if (!nasabah) return NextResponse.json({ error: 'Nasabah tidak ditemukan' }, { status: 404 });
  return NextResponse.json(nasabah);
}

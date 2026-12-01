// src/app/api/setor/[id]/route.ts
// DELETE /api/setor/[id] - Hapus catatan transaksi sampah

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
    await prisma.transaksiSampah.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Catatan transaksi berhasil dihapus' });
  } catch {
    return NextResponse.json({ error: 'Transaksi tidak ditemukan' }, { status: 404 });
  }
}

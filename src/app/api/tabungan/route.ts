// src/app/api/tabungan/route.ts
// GET  /api/tabungan - Riwayat semua penarikan saldo
// POST /api/tabungan - Proses penarikan saldo nasabah

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const SchemaTarik = z.object({
  nasabahId: z.number().int().positive(),
  nominal: z.number().int().positive('Nominal harus lebih dari Rp 0'),
  catatan: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '15');

  const [penarikanList, total, ringkasan] = await Promise.all([
    prisma.penarikan.findMany({
      orderBy: { tanggal: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: { nasabah: { select: { nama: true, kodeNasabah: true } } },
    }),
    prisma.penarikan.count(),
    prisma.nasabah.aggregate({ _sum: { saldo: true } }),
  ]);

  return NextResponse.json({
    data: penarikanList,
    totalSaldoWarga: ringkasan._sum.saldo ?? 0,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const validated = SchemaTarik.parse(body);

    const nasabah = await prisma.nasabah.findUnique({ where: { id: validated.nasabahId } });
    if (!nasabah) return NextResponse.json({ error: 'Nasabah tidak ditemukan' }, { status: 404 });

    if (nasabah.saldo < validated.nominal) {
      return NextResponse.json(
        { error: `Saldo tidak cukup. Saldo tersedia: Rp ${nasabah.saldo.toLocaleString('id-ID')}` },
        { status: 422 }
      );
    }

    const kodePenarikan = `WDR-${Date.now().toString(36).toUpperCase()}`;

    // DB Transaction: Kurangi saldo dan catat penarikan secara atomik
    const result = await prisma.$transaction(async (tx) => {
      await tx.nasabah.update({
        where: { id: nasabah.id },
        data: { saldo: { decrement: validated.nominal } },
      });

      return tx.penarikan.create({
        data: {
          kodePenarikan,
          nasabahId: nasabah.id,
          nominal: validated.nominal,
          catatan: validated.catatan,
        },
        include: { nasabah: { select: { nama: true, kodeNasabah: true, saldo: true } } },
      });
    });

    return NextResponse.json(
      {
        success: true,
        message: `Penarikan Rp ${validated.nominal.toLocaleString('id-ID')} dari ${nasabah.nama} berhasil!`,
        data: result,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

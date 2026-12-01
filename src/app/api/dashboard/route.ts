// src/app/api/dashboard/route.ts
// GET /api/dashboard - Ambil semua metrik ringkasan untuk halaman Dashboard

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Hitung semua metrik sekaligus (paralel)
  const [
    totalNasabah,
    totalSampahResult,
    totalSaldoResult,
    totalNilaiResult,
    transaksiMingguan,
    transaksiTerbaru,
    distribusiKategori,
  ] = await Promise.all([
    // Jumlah nasabah terdaftar
    prisma.nasabah.count(),

    // Total akumulasi sampah (kg)
    prisma.nasabah.aggregate({ _sum: { totalSampah: true } }),

    // Total saldo tabungan warga
    prisma.nasabah.aggregate({ _sum: { saldo: true } }),

    // Total nilai sampah bulan ini
    prisma.transaksiSampah.aggregate({
      _sum: { totalRupiah: true },
      where: { tanggal: { gte: startOfMonth } },
    }),

    // Transaksi 7 hari terakhir (untuk grafik tren)
    prisma.$queryRaw<{ tanggal: string; totalBerat: number; totalNilai: number }[]>`
      SELECT 
        DATE(tanggal) as tanggal,
        SUM(berat) as totalBerat,
        SUM(total_rupiah) as totalNilai
      FROM transaksi_sampahs
      WHERE tanggal >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(tanggal)
      ORDER BY DATE(tanggal) ASC
    `,

    // 5 Transaksi terbaru
    prisma.transaksiSampah.findMany({
      take: 5,
      orderBy: { tanggal: 'desc' },
      include: {
        nasabah: { select: { nama: true, kodeNasabah: true } },
        kategori: { select: { nama: true, satuan: true } },
      },
    }),

    // Distribusi kategori sampah (untuk pie chart)
    prisma.$queryRaw<{ kategori: string; totalBerat: number }[]>`
      SELECT 
        ks.kategori,
        SUM(ts.berat) as totalBerat
      FROM transaksi_sampahs ts
      JOIN kategori_sampahs ks ON ts.kategori_id = ks.id
      GROUP BY ks.kategori
      ORDER BY totalBerat DESC
      LIMIT 6
    `,
  ]);

  return NextResponse.json({
    metrik: {
      totalNasabah,
      totalSampahKg: totalSampahResult._sum.totalSampah ?? 0,
      totalSaldoWarga: totalSaldoResult._sum.saldo ?? 0,
      totalNilaiSampahBulanIni: totalNilaiResult._sum.totalRupiah ?? 0,
    },
    tren7Hari: transaksiMingguan,
    transaksiTerbaru,
    distribusiKategori,
  });
}

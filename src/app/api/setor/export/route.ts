// src/app/api/setor/export/route.ts
// GET /api/setor/export - Export semua transaksi ke file CSV

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const transaksi = await prisma.transaksiSampah.findMany({
    orderBy: { tanggal: 'desc' },
    include: {
      nasabah: { select: { nama: true, kodeNasabah: true, rt: true, rw: true } },
      kategori: { select: { nama: true, satuan: true, kategori: true } },
    },
  });

  const header = ['No', 'Kode Transaksi', 'Tanggal', 'Nama Warga', 'Kode Warga', 'RT/RW',
    'Kategori Sampah', 'Jenis Sampah', 'Berat', 'Satuan', 'Harga Satuan', 'Total Rupiah', 'Metode'];

  const rows = transaksi.map((t, i) => [
    i + 1,
    t.kodeTrx,
    new Date(t.tanggal).toLocaleString('id-ID'),
    t.nasabah?.nama ?? '-',
    t.nasabah?.kodeNasabah ?? '-',
    `RT ${t.nasabah?.rt ?? '?'} / RW ${t.nasabah?.rw ?? '?'}`,
    t.kategori?.kategori ?? '-',
    t.kategori?.nama ?? '-',
    t.berat,
    t.kategori?.satuan ?? 'kg',
    t.hargaSatuan,
    t.totalRupiah,
    t.metode === 'tabungan' ? 'Masuk Tabungan' : 'Tunai',
  ]);

  const csvContent = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\r\n');

  const filename = `Laporan_Bank_Sampah_PKK_${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse('\uFEFF' + csvContent, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}

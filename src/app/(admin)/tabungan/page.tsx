// src/app/(admin)/tabungan/page.tsx
// Halaman Buku Tabungan Warga & Pembukuan Kas

import { prisma } from '@/lib/prisma';
import { formatRupiah, formatTanggalPendek } from '@/lib/utils';
import { Penarikan, Nasabah } from '@prisma/client';

type PenarikanWithNasabah = Penarikan & {
  nasabah: Pick<Nasabah, 'nama' | 'kodeNasabah'> | null;
};

async function getTabunganData() {
  const [penarikanList, sumSaldo, sumPenarikan, totalNasabah] = await Promise.all([
    prisma.penarikan.findMany({
      orderBy: { tanggal: 'desc' },
      take: 50,
      include: { nasabah: { select: { nama: true, kodeNasabah: true } } },
    }) as Promise<PenarikanWithNasabah[]>,
    prisma.nasabah.aggregate({ _sum: { saldo: true } }),
    prisma.penarikan.aggregate({ _sum: { nominal: true } }),
    prisma.nasabah.count(),
  ]);

  return {
    penarikanList,
    totalSaldoWarga: sumSaldo._sum.saldo ?? 0,
    totalPenarikan: sumPenarikan._sum.nominal ?? 0,
    totalNasabah,
  };
}

export default async function TabunganPage() {
  const data = await getTabunganData();

  return (
    <>
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h4 className="fw-bold text-dark mb-1">
            <i className="bi bi-wallet2 text-success me-2"></i>Buku Tabungan Warga &amp; Kas PKK
          </h4>
          <p className="text-muted mb-0">
            Rekapitulasi tabungan warga, pencatatan kas keluar, dan riwayat penarikan saldo.
          </p>
        </div>
      </div>

      {/* Ringkasan Kas */}
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card stat-card p-3 h-100" style={{ borderLeft: '4px solid #198754' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-semibold text-uppercase">Total Saldo Warga Tersimpan</div>
                <h3 className="fw-bold mb-0 text-success mt-1">{formatRupiah(data.totalSaldoWarga)}</h3>
                <small className="text-muted">Dari {data.totalNasabah} warga terdaftar</small>
              </div>
              <div className="stat-icon-badge stat-icon-green">
                <i className="bi bi-piggy-bank"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card stat-card p-3 h-100" style={{ borderLeft: '4px solid #dc3545' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-semibold text-uppercase">Total Saldo Dicairkan (Kas Keluar)</div>
                <h3 className="fw-bold mb-0 text-danger mt-1">{formatRupiah(data.totalPenarikan)}</h3>
                <small className="text-muted">{data.penarikanList.length} transaksi penarikan</small>
              </div>
              <div className="stat-icon-badge stat-icon-orange">
                <i className="bi bi-cash-stack"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabel Riwayat Penarikan */}
      <div className="content-card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold text-dark mb-0">Riwayat Penarikan Saldo (Kas Keluar)</h6>
          <span className="badge bg-light text-dark border">Total: {data.penarikanList.length} Transaksi</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th style={{ width: 50 }}>No</th>
                <th>Kode / Tanggal</th>
                <th>Nama Warga</th>
                <th>Nominal Dicairkan</th>
                <th>Catatan</th>
              </tr>
            </thead>
            <tbody>
              {data.penarikanList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-4">
                    <i className="bi bi-inbox fs-2 text-muted d-block mb-1"></i>
                    Belum ada riwayat penarikan saldo warga.
                  </td>
                </tr>
              ) : (
                data.penarikanList.map((p, idx) => (
                  <tr key={p.id}>
                    <td>{idx + 1}</td>
                    <td>
                      <div className="fw-bold">{p.kodePenarikan}</div>
                      <small className="text-muted">
                        <i className="bi bi-calendar3 me-1"></i>
                        {formatTanggalPendek(p.tanggal)}
                      </small>
                    </td>
                    <td>
                      <div className="fw-semibold text-dark">{p.nasabah?.nama ?? '-'}</div>
                      <small className="text-muted">{p.nasabah?.kodeNasabah}</small>
                    </td>
                    <td>
                      <strong className="text-danger fs-6">- {formatRupiah(p.nominal)}</strong>
                    </td>
                    <td>
                      <span className="text-muted small">{p.catatan || 'Penarikan saldo tunai'}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

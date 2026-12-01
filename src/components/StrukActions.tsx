'use client';
// src/components/StrukActions.tsx
// Tombol cetak struk dan hapus untuk baris tabel setor sampah

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  transaksiId: number;
  kodeTrx: string;
  tanggal: string;
  namaNasabah: string;
  jenisSampah: string;
  berat: string;
  hargaSatuan: string;
  totalRupiah: string;
  metode: string;
}

export default function StrukActions({ transaksiId, kodeTrx, tanggal, namaNasabah, jenisSampah, berat, hargaSatuan, totalRupiah, metode }: Props) {
  const router = useRouter();
  const [showStruk, setShowStruk] = useState(false);

  const handleHapus = async () => {
    if (!confirm('Hapus catatan transaksi ini?')) return;
    await fetch(`/api/setor/${transaksiId}`, { method: 'DELETE' });
    router.refresh();
  };

  return (
    <>
      <div className="btn-group btn-group-sm">
        <button className="btn btn-outline-secondary" title="Lihat Struk" onClick={() => setShowStruk(true)}>
          <i className="bi bi-printer"></i>
        </button>
        <button className="btn btn-outline-danger" title="Hapus" onClick={handleHapus}>
          <i className="bi bi-trash"></i>
        </button>
      </div>

      {showStruk && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-light">
                <h6 className="modal-title fw-bold text-dark">
                  <i className="bi bi-receipt me-2"></i>Bukti Penerimaan Sampah
                </h6>
                <button type="button" className="btn-close" onClick={() => setShowStruk(false)}></button>
              </div>
              <div className="modal-body p-4" id="areaCetakStruk">
                <div className="text-center mb-3">
                  <h5 className="fw-bold mb-1">BANK SAMPAH PKK MANDIRI</h5>
                  <small className="text-muted d-block">Sekretariat PKK RT/RW</small>
                  <hr className="my-2 border-dark" />
                </div>
                <div className="small">
                  {[
                    { label: 'No. Transaksi:', value: kodeTrx },
                    { label: 'Waktu:', value: tanggal },
                    { label: 'Warga / Nasabah:', value: namaNasabah },
                    { label: 'Jenis Sampah:', value: jenisSampah },
                    { label: 'Berat Timbangan:', value: berat },
                    { label: 'Harga Satuan:', value: hargaSatuan },
                  ].map(({ label, value }) => (
                    <div key={label} className="d-flex justify-content-between mb-1">
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                  <hr className="my-2 border-dashed" />
                  <div className="d-flex justify-content-between fs-6 fw-bold">
                    <span>TOTAL DITERIMA:</span>
                    <span className="text-success">{totalRupiah}</span>
                  </div>
                  <div className="mt-2 text-center">
                    <span className="badge bg-secondary">{metode}</span>
                  </div>
                </div>
                <hr className="my-3 border-dark" />
                <small className="text-muted fst-italic text-center d-block">
                  &ldquo;Sampah Terpilah, Lingkungan Bersih, Warga Berdaya&rdquo;<br />
                  Terima Kasih atas Partisipasinya!
                </small>
              </div>
              <div className="modal-footer bg-light justify-content-between">
                <button className="btn btn-secondary" onClick={() => setShowStruk(false)}>Tutup</button>
                <button className="btn btn-success fw-bold" onClick={() => window.print()}>
                  <i className="bi bi-printer-fill me-1"></i>Cetak Struk
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

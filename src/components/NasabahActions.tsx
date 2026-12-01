'use client';
// src/components/NasabahActions.tsx
// Tombol Tarik Saldo dan Hapus untuk baris tabel nasabah

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatRupiah } from '@/lib/utils';

interface Props {
  nasabahId: number;
  nasabahNama: string;
  saldo: number;
}

export default function NasabahActions({ nasabahId, nasabahNama, saldo }: Props) {
  const router = useRouter();
  const [showTarik, setShowTarik] = useState(false);
  const [nominal, setNominal] = useState('');
  const [catatan, setCatatan] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleTarikSaldo = async () => {
    const nominalNum = parseInt(nominal.replace(/[^0-9]/g, ''));
    if (!nominalNum || nominalNum <= 0) return setErrorMsg('Masukkan nominal yang valid!');
    if (nominalNum > saldo) return setErrorMsg(`Saldo tidak cukup! Saldo tersedia: ${formatRupiah(saldo)}`);

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/tabungan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nasabahId, nominal: nominalNum, catatan }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setShowTarik(false);
      setNominal('');
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const handleHapus = async () => {
    if (!confirm(`Hapus data warga "${nasabahNama}"? Seluruh riwayat transaksinya juga akan terhapus!`)) return;
    try {
      const res = await fetch(`/api/nasabah/${nasabahId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus');
      router.refresh();
    } catch {
      alert('Gagal menghapus warga!');
    }
  };

  return (
    <>
      <div className="btn-group btn-group-sm">
        <button
          className="btn btn-outline-success"
          title="Tarik Saldo"
          onClick={() => setShowTarik(true)}
        >
          <i className="bi bi-cash-coin"></i>
        </button>
        <button className="btn btn-outline-danger" title="Hapus Warga" onClick={handleHapus}>
          <i className="bi bi-trash"></i>
        </button>
      </div>

      {/* Inline Tarik Saldo Modal */}
      {showTarik && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-success text-white">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-cash-coin me-2"></i>Penarikan Saldo Tabungan
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowTarik(false)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="alert alert-info py-2 small mb-3">
                  <strong>{nasabahNama}</strong> — Saldo tersedia: <strong className="text-success">{formatRupiah(saldo)}</strong>
                </div>

                {errorMsg && (
                  <div className="alert alert-danger py-2 small mb-3">
                    <i className="bi bi-exclamation-triangle me-1"></i>{errorMsg}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label fw-bold small">Nominal Penarikan <span className="text-danger">*</span></label>
                  <div className="input-group">
                    <span className="input-group-text">Rp</span>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="Contoh: 50000"
                      value={nominal}
                      onChange={(e) => setNominal(e.target.value)}
                      min="1"
                      max={saldo}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold small">Catatan (Opsional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Keperluan penarikan..."
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                  />
                </div>

                {nominal && parseInt(nominal) > 0 && (
                  <div className="p-3 bg-light rounded-3 small">
                    <div className="d-flex justify-content-between">
                      <span>Saldo Sebelum:</span><strong>{formatRupiah(saldo)}</strong>
                    </div>
                    <div className="d-flex justify-content-between text-danger">
                      <span>Dicairkan:</span><strong>- {formatRupiah(parseInt(nominal) || 0)}</strong>
                    </div>
                    <hr className="my-1" />
                    <div className="d-flex justify-content-between text-success">
                      <span>Sisa Saldo:</span>
                      <strong>{formatRupiah(saldo - (parseInt(nominal) || 0))}</strong>
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer bg-light">
                <button className="btn btn-secondary" onClick={() => setShowTarik(false)}>Batal</button>
                <button className="btn btn-success fw-bold" onClick={handleTarikSaldo} disabled={loading}>
                  {loading ? <span className="spinner-border spinner-border-sm"></span> : (
                    <><i className="bi bi-check2-circle me-1"></i>Cairkan Saldo</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

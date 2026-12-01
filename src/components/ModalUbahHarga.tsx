'use client';
// src/components/ModalUbahHarga.tsx

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatRupiah } from '@/lib/utils';

interface Props {
  katalogId: number;
  namaKatalog: string;
  hargaSekarang: number;
}

export default function ModalUbahHarga({ katalogId, namaKatalog, hargaSekarang }: Props) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [hargaBaru, setHargaBaru] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSimpan = async () => {
    const harga = parseInt(hargaBaru);
    if (!harga || harga <= 0) return alert('Harga harus lebih dari 0');

    setLoading(true);
    try {
      const res = await fetch(`/api/katalog?id=${katalogId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ harga }),
      });
      if (!res.ok) throw new Error('Gagal menyimpan harga');
      setShow(false);
      setHargaBaru('');
      router.refresh();
    } catch {
      alert('Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button className="btn btn-sm btn-outline-primary" onClick={() => setShow(true)}>
        <i className="bi bi-pencil me-1"></i>Edit Harga
      </button>

      {show && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-pencil-square me-2"></i>Ubah Harga Sampah
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShow(false)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="mb-3 p-3 bg-light rounded-3">
                  <div className="small text-muted">Jenis Sampah:</div>
                  <div className="fw-bold">{namaKatalog}</div>
                  <div className="small text-muted mt-1">Harga saat ini: <strong className="text-success">{formatRupiah(hargaSekarang)}</strong></div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold small">Harga Beli Baru (Rp/kg) <span className="text-danger">*</span></label>
                  <div className="input-group">
                    <span className="input-group-text">Rp</span>
                    <input
                      type="number"
                      className="form-control"
                      placeholder={String(hargaSekarang)}
                      value={hargaBaru}
                      onChange={(e) => setHargaBaru(e.target.value)}
                      min="1"
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer bg-light">
                <button className="btn btn-secondary" onClick={() => setShow(false)}>Batal</button>
                <button className="btn btn-primary fw-bold" onClick={handleSimpan} disabled={loading}>
                  {loading ? <span className="spinner-border spinner-border-sm"></span> : (
                    <><i className="bi bi-check2 me-1"></i>Simpan Perubahan</>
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

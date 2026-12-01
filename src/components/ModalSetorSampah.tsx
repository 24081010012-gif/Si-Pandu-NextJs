'use client';
// src/components/ModalSetorSampah.tsx
// Modal multi-item dinamis untuk input setor sampah

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { formatRupiah } from '@/lib/utils';
import { KategoriSampah, Nasabah } from '@prisma/client';

interface SetorItem {
  kategoriId: number;
  berat: number;
  subtotal: number;
  namaKategori: string;
  satuan: string;
}

interface Props {
  nasabahList: Pick<Nasabah, 'id' | 'nama' | 'kodeNasabah'>[];
  katalogList: KategoriSampah[];
}

export default function ModalSetorSampah({ nasabahList, katalogList }: Props) {
  const router = useRouter();
  const [nasabahId, setNasabahId] = useState('');
  const [metode, setMetode] = useState<'tabungan' | 'tunai'>('tabungan');
  const [items, setItems] = useState<SetorItem[]>([
    { kategoriId: 0, berat: 0, subtotal: 0, namaKategori: '', satuan: 'kg' },
  ]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const totalBerat = items.reduce((acc, i) => acc + (i.berat || 0), 0);
  const totalRupiah = items.reduce((acc, i) => acc + (i.subtotal || 0), 0);

  const updateItem = useCallback(
    (index: number, field: 'kategoriId' | 'berat', value: number) => {
      setItems((prev) => {
        const updated = [...prev];
        const item = { ...updated[index] };

        if (field === 'kategoriId') {
          const kat = katalogList.find((k) => k.id === value);
          item.kategoriId = value;
          item.namaKategori = kat?.nama ?? '';
          item.satuan = kat?.satuan ?? 'kg';
          item.subtotal = Math.round((kat?.harga ?? 0) * (item.berat || 0));
        } else {
          item.berat = value;
          const kat = katalogList.find((k) => k.id === item.kategoriId);
          item.subtotal = Math.round((kat?.harga ?? 0) * value);
        }

        updated[index] = item;
        return updated;
      });
    },
    [katalogList]
  );

  const addItem = () => {
    setItems((prev) => [...prev, { kategoriId: 0, berat: 0, subtotal: 0, namaKategori: '', satuan: 'kg' }]);
  };

  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!nasabahId) return setErrorMsg('Pilih nasabah terlebih dahulu!');
    const validItems = items.filter((i) => i.kategoriId > 0 && i.berat > 0);
    if (validItems.length === 0) return setErrorMsg('Minimal 1 baris sampah harus diisi dengan benar!');

    setLoading(true);
    try {
      const res = await fetch('/api/setor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nasabahId: parseInt(nasabahId),
          metode,
          items: validItems.map((i) => ({ kategoriId: i.kategoriId, berat: i.berat })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Terjadi kesalahan');

      // Reset form
      setNasabahId('');
      setItems([{ kategoriId: 0, berat: 0, subtotal: 0, namaKategori: '', satuan: 'kg' }]);
      setMetode('tabungan');

      // Tutup modal & refresh
      const modalEl = document.getElementById('modalSetorSampah');
      const { Modal } = await import('bootstrap');
      const modal = Modal.getInstance(modalEl!) || new Modal(modalEl!);
      modal.hide();

      router.refresh();
      alert(data.message);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  // Kelompokkan katalog berdasarkan kategori untuk dropdown optgroup
  const katalogGrouped = katalogList.reduce<Record<string, KategoriSampah[]>>((acc, item) => {
    if (!acc[item.kategori]) acc[item.kategori] = [];
    acc[item.kategori].push(item);
    return acc;
  }, {});

  return (
    <div className="modal fade" id="modalSetorSampah" tabIndex={-1} aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div className="modal-content border-0 shadow">
          <div className="modal-header bg-success text-white">
            <h5 className="modal-title fw-bold">
              <i className="bi bi-recycle me-2"></i>Form Input Setor Sampah Warga
            </h5>
            <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4">
              {errorMsg && (
                <div className="alert alert-danger py-2 px-3 small mb-3">
                  <i className="bi bi-exclamation-triangle me-1"></i>{errorMsg}
                </div>
              )}

              {/* Pilih Nasabah */}
              <div className="mb-3">
                <label className="form-label fw-bold">
                  Pilih Nama Warga / Nasabah <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select form-select-lg"
                  value={nasabahId}
                  onChange={(e) => setNasabahId(e.target.value)}
                  required
                >
                  <option value="">— Pilih Warga —</option>
                  {nasabahList.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.kodeNasabah} — {n.nama}
                    </option>
                  ))}
                </select>
                <div className="form-text">
                  Jika belum ada, daftarkan terlebih dahulu di menu <strong>Data Warga</strong>.
                </div>
              </div>

              {/* Baris Item Dinamis */}
              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label fw-bold mb-0">
                    <i className="bi bi-list-check me-1 text-success"></i>
                    Rincian Jenis &amp; Timbangan Sampah <span className="text-danger">*</span>
                  </label>
                  <button type="button" className="btn btn-sm btn-outline-success fw-bold" onClick={addItem}>
                    <i className="bi bi-plus-circle me-1"></i>+ Tambah Jenis Sampah
                  </button>
                </div>

                <div className="d-flex flex-column gap-2">
                  {items.map((item, idx) => (
                    <div key={idx} className="card border p-3 position-relative">
                      <div className="row g-2 align-items-end">
                        <div className="col-sm-6">
                          <label className="form-label small fw-semibold text-muted">
                            Jenis Sampah
                          </label>
                          <select
                            className="form-select"
                            value={item.kategoriId || ''}
                            onChange={(e) => updateItem(idx, 'kategoriId', parseInt(e.target.value))}
                          >
                            <option value="">— Pilih Jenis Sampah —</option>
                            {Object.entries(katalogGrouped).map(([kat, items]) => (
                              <optgroup key={kat} label={kat}>
                                {items.map((k) => (
                                  <option key={k.id} value={k.id}>
                                    {k.nama} ({formatRupiah(k.harga)}/{k.satuan})
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>
                        <div className="col-sm-3">
                          <label className="form-label small fw-semibold text-muted">
                            Berat ({item.satuan})
                          </label>
                          <input
                            type="number"
                            className="form-control"
                            placeholder="0.0"
                            min="0.1"
                            step="0.1"
                            value={item.berat || ''}
                            onChange={(e) => updateItem(idx, 'berat', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div className="col-sm-2">
                          <label className="form-label small fw-semibold text-muted">Subtotal</label>
                          <div className="form-control bg-light fw-bold text-success small">
                            {formatRupiah(item.subtotal)}
                          </div>
                        </div>
                        <div className="col-sm-1 text-end">
                          {items.length > 1 && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => removeItem(idx)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Grand Total */}
              <div
                className="p-3 rounded-3 d-flex flex-wrap align-items-center justify-content-between mb-3"
                style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}
              >
                <div>
                  <small className="text-muted text-uppercase fw-bold">Total Berat Sampah:</small>
                  <div className="fs-5 fw-bold text-dark">{totalBerat.toFixed(1)} Kg</div>
                </div>
                <div className="text-md-end mt-2 mt-md-0">
                  <small className="text-muted text-uppercase fw-bold">Total Diterima Warga:</small>
                  <div className="fs-2 fw-bold text-success">{formatRupiah(totalRupiah)}</div>
                </div>
              </div>

              {/* Metode Pembayaran */}
              <div>
                <label className="form-label fw-bold">
                  Pilihan Pembayaran / Penyimpanan Uang <span className="text-danger">*</span>
                </label>
                <div className="row g-2">
                  <div className="col-sm-6">
                    <div
                      className={`p-3 border rounded-3 cursor-pointer ${metode === 'tabungan' ? 'border-success bg-success bg-opacity-10' : 'bg-white'}`}
                      onClick={() => setMetode('tabungan')}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="fw-bold text-success">
                        <i className="bi bi-wallet2 me-1"></i>Masuk Buku Tabungan
                      </div>
                      <small className="text-muted">Uang disimpan dan saldo tabungan warga bertambah otomatis.</small>
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div
                      className={`p-3 border rounded-3 cursor-pointer ${metode === 'tunai' ? 'border-primary bg-primary bg-opacity-10' : 'bg-white'}`}
                      onClick={() => setMetode('tunai')}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="fw-bold text-primary">
                        <i className="bi bi-cash me-1"></i>Bayar Tunai Langsung
                      </div>
                      <small className="text-muted">Uang langsung diserahkan tunai ke warga saat penimbangan.</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer bg-light">
              <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
              <button type="submit" disabled={loading} className="btn btn-success fw-bold px-4 py-2">
                {loading ? (
                  <><span className="spinner-border spinner-border-sm me-1"></span>Menyimpan...</>
                ) : (
                  <><i className="bi bi-check2-circle me-1"></i>Simpan Setoran</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

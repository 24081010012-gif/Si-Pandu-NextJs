'use client';
// src/components/ModalTambahNasabah.tsx

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const Schema = z.object({
  nama: z.string().min(3, 'Nama minimal 3 karakter'),
  nik: z.string().optional(),
  noHp: z.string().optional(),
  rt: z.string().optional(),
  rw: z.string().optional(),
  saldoAwal: z.coerce.number().min(0).default(0),
});

type FormData = z.infer<typeof Schema>;

export default function ModalTambahNasabah() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(Schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/nasabah', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Gagal mendaftarkan warga');

      reset();
      const { Modal } = await import('bootstrap');
      const modalEl = document.getElementById('modalTambahNasabah');
      const modal = Modal.getInstance(modalEl!) || new Modal(modalEl!);
      modal.hide();

      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal fade" id="modalTambahNasabah" tabIndex={-1} aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow">
          <div className="modal-header bg-success text-white">
            <h5 className="modal-title fw-bold">
              <i className="bi bi-person-plus-fill me-2"></i>Pendaftaran Warga Baru
            </h5>
            <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="modal-body p-4">
              {errorMsg && (
                <div className="alert alert-danger py-2 px-3 small mb-3">
                  <i className="bi bi-exclamation-triangle me-1"></i>{errorMsg}
                </div>
              )}

              <div className="mb-3">
                <label className="form-label fw-bold small">Nama Lengkap <span className="text-danger">*</span></label>
                <input {...register('nama')} className={`form-control ${errors.nama ? 'is-invalid' : ''}`} placeholder="Contoh: Ibu Siti Rahma" />
                {errors.nama && <div className="invalid-feedback">{errors.nama.message}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold small">NIK / No. KTP</label>
                <input {...register('nik')} className="form-control" placeholder="16 digit nomor KTP (opsional)" />
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold small">No. WhatsApp</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-whatsapp text-success"></i></span>
                  <input {...register('noHp')} className="form-control" placeholder="0812-3456-7890" />
                </div>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label fw-bold small">RT</label>
                  <input {...register('rt')} className="form-control" placeholder="03" />
                </div>
                <div className="col-6">
                  <label className="form-label fw-bold small">RW</label>
                  <input {...register('rw')} className="form-control" placeholder="05" />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold small">Saldo Awal (Rp)</label>
                <div className="input-group">
                  <span className="input-group-text">Rp</span>
                  <input {...register('saldoAwal')} type="number" min="0" className="form-control" placeholder="0" />
                </div>
                <div className="form-text">Isi 0 jika tidak ada saldo awal.</div>
              </div>
            </div>

            <div className="modal-footer bg-light">
              <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
              <button type="submit" disabled={loading} className="btn btn-success fw-bold">
                {loading ? (
                  <><span className="spinner-border spinner-border-sm me-1"></span>Mendaftarkan...</>
                ) : (
                  <><i className="bi bi-check2-circle me-1"></i>Daftarkan Nasabah</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

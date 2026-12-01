'use client';
// src/app/login/page.tsx
// Halaman Login Admin Si Pandu

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const LoginSchema = z.object({
  username: z.string().min(1, 'Username tidak boleh kosong'),
  password: z.string().min(1, 'Password tidak boleh kosong'),
  remember: z.boolean().optional(),
});

type LoginForm = z.infer<typeof LoginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { remember: true },
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const result = await signIn('credentials', {
        username: data.username,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        setErrorMsg('Username atau password salah! Silakan coba lagi.');
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setErrorMsg('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-body d-flex align-items-center justify-content-center min-vh-100">
      <div className="login-card">
        {/* Header */}
        <div className="login-header text-center p-4 pb-3">
          <div className="login-logo mx-auto mb-3">
            <i className="bi bi-recycle fs-1 text-success"></i>
          </div>
          <h4 className="fw-bold text-dark mb-1">Si Pandu</h4>
          <p className="text-muted small mb-0">Portal Khusus Login Admin &amp; Pengurus Si Pandu</p>
        </div>

        {/* Form */}
        <div className="p-4 pt-2">
          {errorMsg && (
            <div className="alert alert-danger py-2 px-3 small d-flex align-items-center gap-2 mb-3 rounded-3">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-3">
              <label className="form-label fw-bold small text-muted">Username Admin</label>
              <div className="input-group">
                <span className="input-group-text bg-light">
                  <i className="bi bi-person text-success"></i>
                </span>
                <input
                  {...register('username')}
                  type="text"
                  className={`form-control ${errors.username ? 'is-invalid' : ''}`}
                  placeholder="Masukkan username"
                  autoFocus
                />
                {errors.username && (
                  <div className="invalid-feedback">{errors.username.message}</div>
                )}
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold small text-muted">Kata Sandi (Password)</label>
              <div className="input-group">
                <span className="input-group-text bg-light">
                  <i className="bi bi-lock text-success"></i>
                </span>
                <input
                  {...register('password')}
                  type="password"
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="Masukkan kata sandi"
                />
                {errors.password && (
                  <div className="invalid-feedback">{errors.password.message}</div>
                )}
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="form-check">
                <input {...register('remember')} className="form-check-input" type="checkbox" id="rememberMe" />
                <label className="form-check-label small text-muted" htmlFor="rememberMe">
                  Ingat saya di perangkat ini
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-success w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm"
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm"></span>
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right fs-5"></i>
                  <span>Masuk ke Dashboard</span>
                </>
              )}
            </button>
          </form>

          {/* Info Akun */}
          <div className="mt-4 p-3 bg-light rounded-3 border text-center">
            <div className="small fw-bold text-success mb-1">
              <i className="bi bi-info-circle me-1"></i>Akun Admin Standar:
            </div>
            <div className="small text-muted">
              Username: <strong className="text-dark">admin</strong>
            </div>
            <div className="small text-muted">
              Password: <strong className="text-dark">admin123</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

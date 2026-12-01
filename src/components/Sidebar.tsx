'use client';
// src/components/Sidebar.tsx

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';

const menuItems = [
  { href: '/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
  { href: '/nasabah', icon: 'bi-people-fill', label: 'Data Warga / Nasabah' },
  { href: '/setor', icon: 'bi-trash3-fill', label: 'Pengumpulan Sampah' },
  { href: '/tabungan', icon: 'bi-wallet2', label: 'Buku Tabungan Warga' },
  { href: '/katalog', icon: 'bi-tags-fill', label: 'Master Harga Sampah' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      id="sidebar"
      className="d-flex flex-column flex-shrink-0"
      style={{
        width: 260,
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #0f5132 0%, #146c43 100%)',
        color: '#fff',
        zIndex: 1000,
      }}
    >
      {/* Brand Logo */}
      <div style={{ padding: '1.5rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.15)' }}>
        <div className="d-flex align-items-center gap-3">
          <div
            className="bg-white text-success rounded-circle d-flex align-items-center justify-content-center shadow-sm"
            style={{ width: 44, height: 44, flexShrink: 0 }}
          >
            <i className="bi bi-recycle fs-4"></i>
          </div>
          <div>
            <h5 className="mb-0 fw-bold text-white">SI PANDU</h5>
            <small style={{ color: 'rgba(255,255,255,0.5)' }}>Simpanan Terpadu</small>
          </div>
        </div>
      </div>

      {/* Quick Action Button */}
      <div className="px-3 pt-3 pb-1">
        <button
          className="btn btn-warning w-100 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2 py-2"
          data-bs-toggle="modal"
          data-bs-target="#modalSetorSampah"
        >
          <i className="bi bi-plus-circle-fill"></i> Setor Sampah
        </button>
      </div>

      {/* Menu Navigasi */}
      <ul className="nav nav-pills flex-column mb-auto mt-2">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <li key={item.href} className="nav-item">
              <Link
                href={item.href}
                className="nav-link d-flex align-items-center gap-3"
                style={{
                  color: isActive ? '#0f5132' : 'rgba(255,255,255,0.82)',
                  background: isActive ? '#ffffff' : 'transparent',
                  fontWeight: isActive ? 700 : 500,
                  padding: '0.85rem 1.25rem',
                  borderRadius: '0.5rem',
                  margin: '0.25rem 0.75rem',
                  boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
                  transition: 'all 0.2s ease',
                  textDecoration: 'none',
                }}
              >
                <i className={`bi ${item.icon}`} style={{ fontSize: '1.2rem' }}></i>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Footer / Logout */}
      <div className="p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="d-flex align-items-center justify-content-between">
          <div>
            <div className="fw-bold text-white small">
              <i className="bi bi-shield-check text-warning me-1"></i>Admin PKK
            </div>
            <small style={{ color: 'rgba(255,255,255,0.5)' }}>Sistem Aktif • Versi 2.0</small>
          </div>
          <button
            className="btn btn-sm btn-outline-light border-0 p-1"
            onClick={() => signOut({ callbackUrl: '/login' })}
            title="Keluar"
          >
            <i className="bi bi-box-arrow-right fs-5 text-danger"></i>
          </button>
        </div>
      </div>
    </aside>
  );
}

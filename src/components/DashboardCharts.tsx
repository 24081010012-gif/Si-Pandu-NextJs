'use client';
// src/components/DashboardCharts.tsx
// Chart.js Charts untuk Dashboard (Client Component)

import { useEffect, useRef } from 'react';

export default function DashboardCharts() {
  const trenRef = useRef<HTMLCanvasElement>(null);
  const distribusiRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let trenChart: unknown;
    let distribusiChart: unknown;

    const loadCharts = async () => {
      const { Chart, registerables } = await import('chart.js');
      Chart.register(...registerables);

      // Ambil data dari API
      const res = await fetch('/api/dashboard');
      if (!res.ok) return;
      const data = await res.json();

      Tren Chart
      if (trenRef.current) {
        trenChart = new Chart(trenRef.current, {
          type: 'bar',
          data: {
            labels: data.tren7Hari.map((t: { tanggal: string }) =>
              new Date(t.tanggal).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })
            ),
            datasets: [{
              label: 'Berat Sampah (Kg)',
              data: data.tren7Hari.map((t: { totalBerat: number }) => t.totalBerat),
              backgroundColor: 'rgba(25, 135, 84, 0.7)',
              borderColor: '#198754',
              borderWidth: 2,
              borderRadius: 6,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { callback: (v) => `${v} Kg` } } },
          },
        });
      }

      // Distribusi Donut Chart
      if (distribusiRef.current && data.distribusiKategori.length > 0) {
        distribusiChart = new Chart(distribusiRef.current, {
          type: 'doughnut',
          data: {
            labels: data.distribusiKategori.map((d: { kategori: string }) => d.kategori),
            datasets: [{
              data: data.distribusiKategori.map((d: { totalBerat: number }) => d.totalBerat),
              backgroundColor: ['#198754', '#0d6efd', '#ffc107', '#dc3545', '#20c997', '#6f42c1'],
              borderWidth: 2,
              borderColor: '#fff',
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } },
          },
        });
      }
    };

    loadCharts();

    return () => {
      if (trenChart && typeof (trenChart as { destroy: () => void }).destroy === 'function') {
        (trenChart as { destroy: () => void }).destroy();
      }
      if (distribusiChart && typeof (distribusiChart as { destroy: () => void }).destroy === 'function') {
        (distribusiChart as { destroy: () => void }).destroy();
      }
    };
  }, []);

  return (
    <div className="row g-4 mb-4">
      <div className="col-lg-7">
        <div className="content-card h-100">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h6 className="fw-bold text-dark mb-0">
              <i className="bi bi-graph-up text-success me-2"></i>Tren Pengumpulan Sampah (7 Hari Terakhir)
            </h6>
            <span className="badge bg-light text-muted border">Kilogram (Kg)</span>
          </div>
          <div style={{ height: 260, position: 'relative' }}>
            <canvas ref={trenRef}></canvas>
          </div>
        </div>
      </div>
      <div className="col-lg-5">
        <div className="content-card h-100">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h6 className="fw-bold text-dark mb-0">
              <i className="bi bi-pie-chart text-primary me-2"></i>Komposisi Jenis Sampah
            </h6>
          </div>
          <div style={{ height: 260, position: 'relative' }}>
            <canvas ref={distribusiRef}></canvas>
          </div>
        </div>
      </div>
    </div>
  );
}

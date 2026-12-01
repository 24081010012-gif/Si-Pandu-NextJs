# Si Pandu Next.js Edition
## Sistem Informasi Bank Sampah & Tabungan Kas PKK

Versi modern dari **Si Pandu** yang dibangun ulang dengan **Next.js 15**, **TypeScript**, **Prisma ORM**, dan **NextAuth.js** — persis fitur yang sama dengan versi Laravel di `c:\Project`, tapi dengan arsitektur full-stack JavaScript modern.

---

## ⚡ Tech Stack

| Layer | Teknologi |
|---|---|
| **Framework** | Next.js 15 (App Router) |
| **Bahasa** | TypeScript |
| **Database ORM** | Prisma (pengganti Eloquent) |
| **Database** | MySQL (sama seperti versi Laravel) |
| **Autentikasi** | NextAuth.js v5 (pengganti Laravel Auth) |
| **UI / Style** | Bootstrap 5.3 + Custom CSS |
| **Validasi Form** | React Hook Form + Zod |
| **Deploy** | Vercel (gratis) |

---

## 🗂️ Struktur Folder

```
c:/Project NextJS/
├── prisma/
│   ├── schema.prisma         # Definisi skema database (pengganti migrations/)
│   └── seed.ts               # Seed 57 jenis sampah BSI Surabaya + admin awal
│
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # Root layout (SessionProvider)
│   │   ├── page.tsx                      # Redirect root → /dashboard atau /login
│   │   ├── login/page.tsx                # Halaman login admin
│   │   ├── (admin)/
│   │   │   ├── layout.tsx                # Layout sidebar + navbar untuk semua halaman admin
│   │   │   ├── dashboard/page.tsx        # Dashboard KPI + charts
│   │   │   ├── nasabah/page.tsx          # Data Warga / Nasabah
│   │   │   ├── setor/page.tsx            # Pengumpulan / Setor Sampah
│   │   │   ├── tabungan/page.tsx         # Buku Tabungan Warga
│   │   │   └── katalog/page.tsx          # Master Harga Sampah (57 jenis)
│   │   └── api/
│   │       ├── auth/[...nextauth]/        # Endpoint autentikasi NextAuth
│   │       ├── dashboard/route.ts        # GET metrik ringkasan dashboard
│   │       ├── nasabah/route.ts          # GET list + POST tambah nasabah
│   │       ├── nasabah/[id]/route.ts     # GET detail + DELETE hapus nasabah
│   │       ├── setor/route.ts            # GET list + POST input setoran multi-item
│   │       ├── setor/[id]/route.ts       # DELETE hapus transaksi
│   │       ├── setor/export/route.ts     # GET export CSV
│   │       ├── tabungan/route.ts         # GET list + POST tarik saldo
│   │       └── katalog/route.ts          # GET list + PATCH ubah harga
│   │
│   ├── components/
│   │   ├── Sidebar.tsx                   # Sidebar navigasi hijau (identik desain Laravel)
│   │   ├── TopNavbar.tsx                 # Header topbar dengan tanggal & user badge
│   │   ├── DashboardCharts.tsx           # Chart.js: Tren & Distribusi Sampah
│   │   ├── ModalSetorSampah.tsx          # Modal multi-item dinamis setor sampah
│   │   ├── ModalTambahNasabah.tsx        # Modal pendaftaran warga baru
│   │   ├── NasabahActions.tsx            # Tombol Tarik Saldo & Hapus warga
│   │   ├── StrukActions.tsx              # Tombol Cetak Struk & Hapus transaksi
│   │   ├── ModalUbahHarga.tsx            # Modal ubah harga per jenis sampah
│   │   └── SessionProviderWrapper.tsx    # NextAuth SessionProvider wrapper
│   │
│   ├── lib/
│   │   ├── auth.ts                       # Konfigurasi NextAuth (CredentialsProvider)
│   │   ├── prisma.ts                     # Singleton Prisma Client
│   │   └── utils.ts                      # formatRupiah, formatTanggal, dll.
│   │
│   ├── middleware.ts                     # Route protection middleware NextAuth
│   └── styles/globals.css               # Custom CSS (identik desain c:\Project\css\style.css)
│
├── .env.local                            # Variabel lingkungan (DATABASE_URL, NEXTAUTH_SECRET)
├── .env.example                          # Template env untuk dibagikan ke tim
├── next.config.js                        # Konfigurasi Next.js
├── tsconfig.json                         # Konfigurasi TypeScript
└── package.json                          # Dependencies
```

---

## 🚀 Cara Menjalankan (Setelah Install Node.js)

### Prasyarat
- **Node.js** v18 atau lebih baru → Download di [nodejs.org](https://nodejs.org)
- **Laragon** aktif (MySQL menyala) → Gunakan database yang sama: `db_banksampah_pkk`

### Langkah 1: Install Dependencies
```bash
cd "c:\Project NextJS"
npm install
```

### Langkah 2: Setup Environment
Salin file `.env.example` menjadi `.env.local`:
```bash
copy .env.example .env.local
```
Isi `DATABASE_URL` dengan koneksi MySQL Laragon Anda:
```
DATABASE_URL="mysql://root@localhost:3306/db_banksampah_pkk"
NEXTAUTH_SECRET="isi-dengan-string-random-panjang"
NEXTAUTH_URL="http://localhost:3000"
```

### Langkah 3: Migrate & Seed Database
```bash
npx prisma migrate dev --name init
npx prisma generate
npm run db:seed
```

### Langkah 4: Jalankan Server Development
```bash
npm run dev
```
Buka browser: **http://localhost:3000**

---

## 🔐 Kredensial Login
- **Username**: `admin`
- **Password**: `admin123`

---

## 🌟 Perbandingan Versi Laravel vs Next.js

| Fitur | Laravel (`c:\Project`) | Next.js (`c:\Project NextJS`) |
|---|---|---|
| **Bahasa** | PHP 8 | TypeScript |
| **Frontend** | Blade + Vanilla JS | React (Server + Client Components) |
| **Backend** | Laravel Controllers | Next.js API Routes |
| **ORM** | Eloquent | Prisma |
| **Auth** | Laravel Auth | NextAuth.js |
| **Validasi** | Laravel Validator | Zod + React Hook Form |
| **Database** | MySQL | MySQL (sama) |
| **Deploy** | Laragon / cPanel | Vercel / Railway |
| **Hot Reload** | Manual Artisan | Otomatis Next.js |
| **TypeSafety** | ❌ | ✅ Full TypeScript |
| **API Ready** | ❌ (SSR only) | ✅ REST API bawaan |

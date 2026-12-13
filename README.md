# Angonduit — Personal Multi-Asset Investment Portfolio Tracker

**Angonduit** adalah aplikasi manajemen dan pelacakan portofolio investasi multi-aset (*Saham IDX, Saham US, Kripto, Reksa Dana, Emas, dan Kas/RDN*) yang dirancang untuk mencatat mutasi transaksi, memantau valuasi *real-time* lintas mata uang (`IDR` & `USD`), mengelola penjatahan e-IPO, hingga mengekspor laporan kinerja portofolio.

---

## Fitur & Modul Utama

### 1. Dashboard & Analitik Portofolio
* **KPI Ringkasan Portofolio:** Total nilai portofolio saat ini, total modal tertanam, *Unrealized PnL*, dan *Realized PnL* yang terkonversi otomatis sesuai mata uang dasar (`IDR` atau `USD`).
* **Grafik Pertumbuhan Kekayaan (*Wealth Growth Chart*):** Visualisasi perkembangan nilai aset dari waktu ke waktu.
* **Komposisi Aset & Top Holdings:** Breakdown alokasi aset berdasarkan kategori instrumen serta daftar kepemilikan aset terbesar.
* **Widget Ringkasan IPO & Mutasi Terbaru:** Akses cepat ke status penjatahan IPO terkini dan riwayat transaksi terakhir.
* **Mode Privasi Saldo (*Hide Balance*):** Menyembunyikan nominal angka sensitif di seluruh antarmuka dengan satu klik.

### 2. Manajemen Aset (*Portfolio Assets*)
* **Multi-Instrumen & Satuan Otomatis:** Mendukung konversi otomatis satuan **Lot** (1 lot = 100 lembar) untuk saham Indonesia (IDX) dan unit desimal untuk saham US, kripto, maupun emas.
* **Detail Per Aset:** Halaman rincian per ticker lengkap dengan harga rata-rata beli (*Average Price*), nilai pasar terkini, riwayat mutasi khusus aset tersebut, serta pencatatan transaksi langsung dari halaman detail.
* **Sinkronisasi Harga Pasar:** Pembaruan harga pasar otomatis melalui provider market data maupun input harga manual.

### 3. Transaksi & Order Ticket
* **Pencatatan Mutasi Lengkap:** Mendukung transaksi **BELI**, **JUAL**, **DIVIDEN**, serta pencatatan **Fee/Biaya Transaksi** dan catatan pribadi.
* **Kalkulasi Realized PnL Otomatis:** Menghitung keuntungan/kerugian terealisasi secara akurat saat aset dijual sebagian maupun seluruhnya.
* **Filter & Pencarian Cepat:** Filter riwayat transaksi berdasarkan jenis aksi, emiten/aset tertentu, atau kata kunci.

### 4. Pelacakan Dividen (*Dividends Tracker*)
* Rekap khusus arus kas dividen yang diterima dari seluruh instrumen investasi lengkap dengan tanggal pencatatan, nominal bersih, dan riwayat per emiten.

### 5. IPO Tracker & Konversi Portofolio
* **Tracking Pemesanan e-IPO:** Mencatat harga penawaran (`IPO Price`), jumlah lot pesanan (`Ordered Lots`), lot penjatahan (`Allotted Lots`), serta menghitung otomatis dana terpakai dan dana *refund*.
* **Konversi ke Portofolio:** Mengonversi hasil penjatahan IPO secara otomatis menjadi aset dan transaksi `BELI` perdana di portofolio utama.

### 6. Market Watchlist & Candlestick Chart
* **Vela Candlestick Chart:** Grafik pergerakan harga historis (OHLCV) interaktif untuk memantau pergerakan pasar.
* **Market Ticker & Jadwal Bursa:** *Running ticker* harga pasar di footer beserta indikator status jam perdagangan bursa (IDX, US Market, & Crypto 24/7).

### 7. Laporan & Ekspor Data (*Reports*)
* **Breakdown Alokasi Aset:** Analisis distribusi modal dan valuasi berdasarkan kategori instrumen.
* **Ekspor Laporan:** Unduh rekap portofolio dan riwayat transaksi ke dalam format **Excel (`.xlsx`)** dan **CSV (`.csv`)**.

### 8. Audit Log & Pengaturan (*Settings*)
* **Activity Logs:** Pencatatan jejak aktivitas (*audit trail*) untuk setiap perubahan data penting di dalam sistem.
* **Master Data Dinamis:** Pengelolaan daftar **Kategori Instrumen** dan **Platform / Sekuritas** sesuai kebutuhan pengguna.
* **Preferensi Mata Uang & Kurs:** Pengaturan mata uang utama (`IDR` / `USD`) dan kurs konversi `USD/IDR` yang tersinkronisasi ke seluruh kalkulasi portofolio.
* **Keamanan Akun:** Autentikasi berbasis JWT, pembaruan profil, dan penggantian kata sandi.

---

## Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| **Frontend** | Next.js (App Router), React, TypeScript, Tailwind CSS v4, Lucide Icons |
| **Backend** | Node.js, Express, TypeScript, Prisma ORM |
| **Database** | MySQL / MariaDB |
| **Autentikasi & Keamanan** | JWT (*JSON Web Token*), Password Hashing, Request Validation |
| **Ekspor & Market Data** | ExcelJS / CSV Exporter, Market Price & OHLCV Chart Provider |
| **Code Quality & Audit** | ESLint, Biome, Knip (*unused code detection*), JSCPD (*duplication check*) |

---

## Struktur Proyek

```text
ANGONDUIT/
├── backend/                  # REST API Express + TypeScript + Prisma
│   ├── prisma/               # Skema database, migrasi, dan seeder
│   └── src/
│       ├── config/           # Konfigurasi Prisma client
│       ├── constants/        # Konstanta daftar saham & referensi
│       ├── controllers/      # Handler request & response HTTP
│       ├── exporters/        # Generator file Excel (.xlsx) & CSV
│       ├── helpers/          # Helper mata uang, tanggal, & response
│       ├── middlewares/      # Auth JWT, audit log, validasi, & error handler
│       ├── providers/        # Integrasi harga pasar & chart OHLCV
│       ├── routes/           # Definisi endpoint API
│       ├── services/         # Logika bisnis utama & kalkulasi portofolio
│       ├── types/            # Definisi tipe TypeScript
│       └── validators/       # Skema validasi payload request
│
└── frontend/                 # Aplikasi Web Next.js (App Router)
    └── src/
        ├── app/              # Halaman (auth, dashboard, assets, transactions, ipo, dll.)
        ├── components/       # Komponen UI modular per fitur
        ├── constants/        # Konstanta navigasi, IPO, & transaksi
        ├── context/          # React Context (visibilitas saldo)
        ├── hooks/            # Custom hooks state & fetching data
        ├── services/         # API client & service layer ke backend
        ├── types/            # Definisi tipe frontend
        └── utils/            # Kalkulator portofolio, formatter mata uang, & satuan lot
```

---

## Panduan Instalasi & Menjalankan Secara Lokal

### Prasyarat
* **Node.js** v20 atau lebih baru
* **MySQL / MariaDB** aktif

### 1. Clone Repositori
```bash
git clone https://github.com/NagataDarmawan/ANGONDUIT.git
cd ANGONDUIT
```

### 2. Konfigurasi & Jalankan Backend
```bash
cd backend
npm install
cp .env.example .env
```
Sesuaikan variabel `DATABASE_URL`, `JWT_SECRET`, dan `PORT` di file `backend/.env`, lalu jalankan migrasi database dan server:
```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

### 3. Konfigurasi & Jalankan Frontend
Buka terminal baru di root proyek:
```bash
cd frontend
npm install
```
Buat file `frontend/.env.local` dan arahkan ke URL backend:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
Jalankan server pengembangan frontend:
```bash
npm run dev
```
Aplikasi dapat diakses melalui `http://localhost:3000`.
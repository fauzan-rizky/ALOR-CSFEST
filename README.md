# OrgManager — Mini Student Organization Manager

**OrgManager** adalah aplikasi web manajemen organisasi mahasiswa yang dirancang untuk membantu ketua dan pengurus inti dalam mengelola daftar anggota, membagi tugas kepada Penanggung Jawab (PJ), menetapkan tenggat waktu (*deadline*), serta memantau progres pekerjaan secara terpusat dan real-time.

---

## Link Akses Produk (Deployment)

> **Catatan:** Jika aplikasi sudah melalui tahap *deployment*, silakan lengkapi tautan di bawah ini.

- **URL Website:** `https://isi-url-deployment-anda.example` *(atau isi "Belum di-deploy / dijalankan secara lokal" jika belum dipublikasikan)*
- **Repositori:** [https://github.com/fauzan-rizky/ALOR-CSFEST](https://github.com/fauzan-rizky/ALOR-CSFEST)

---

## Deskripsi Proyek & Fitur Utama

Pengelolaan tugas di organisasi mahasiswa sering kali tersebar di berbagai grup chat sehingga sulit memantau siapa yang bertanggung jawab dan tugas mana yang mendekati atau melewati tenggat waktu. **OrgManager** menyederhanakan alur kerja tersebut dalam satu workspace terpadu:

1. **Autentikasi Pengurus**
   - Akses workspace dilindungi login berbasis email dan kata sandi menggunakan **Supabase Auth** serta kebijakan **Row Level Security (RLS)** pada PostgreSQL.
2. **Dashboard Ringkasan (`/`)**
   - Menampilkan metrik utama organisasi: **Total Anggota**, **Total Tugas**, **Tugas Selesai**, dan **Tugas Belum Selesai**.
   - Indikator otomatis untuk jumlah tugas berstatus **Terlambat** beserta filter status (*Semua*, *Terlambat*, *To Do*, *In Progress*, *Completed*).
3. **Manajemen Anggota (`/members`)**
   - Tambah dan hapus data pengurus beserta divisi (*Pubdok*, *Humas*, *Bendahara*, *Sekretaris*, *Acara*, *Perlengkapan*, *Kaderisasi*, *Ketua / Inti*, atau divisi kustom).
   - Menampilkan jumlah tugas yang sedang dipegang oleh masing-masing anggota.
4. **Manajemen Tugas (`/tasks`)**
   - Buat tugas baru dengan menentukan judul, anggota sebagai PJ, dan tanggal *deadline*.
   - Pembaruan status tugas (`To Do`, `In Progress`, `Completed`) langsung dari tabel dengan sinkronisasi otomatis ke database.
   - Deteksi status **`Terlambat`** otomatis apabila tanggal *deadline* sudah terlewati dan tugas belum berstatus `Completed`.

---

## Teknologi yang Digunakan (Tech Stack)

| Lapisan | Teknologi |
| :--- | :--- |
| **Frontend Framework** | Svelte 5 (Runes Mode), SvelteKit 3 |
| **Build Tool** | Vite 8 |
| **Runtime & Package Manager** | Deno |
| **Backend & Database** | Supabase (Supabase Auth + PostgreSQL + Row Level Security) |
| **Testing** | Deno Test (`node:assert/strict`) |

---

## Struktur Proyek

```text
.
├── supabase/
│   └── schema.sql                  # Skema tabel (members, tasks), index, dan kebijakan RLS
├── src/
│   ├── lib/
│   │   ├── components/             # Komponen UI (Sidebar, LoginView, MetricCard, StatusBadge)
│   │   ├── stores/
│   │   │   └── orgStore.svelte.js  # State management reaktif (Svelte 5 runes) untuk auth, anggota, dan tugas
│   │   ├── styles/
│   │   │   └── app.css             # Styling global aplikasi
│   │   ├── supabase.js             # Inisialisasi client Supabase
│   │   ├── taskStatus.js           # Logika status tugas, deteksi terlambat, format tanggal, dan metrik
│   │   └── taskStatus.test.js      # Unit test untuk helper status & metrik dashboard
│   └── routes/
│       ├── +layout.svelte          # Layout utama & proteksi autentikasi
│       ├── +page.svelte            # Halaman Dashboard
│       ├── members/+page.svelte    # Halaman manajemen anggota
│       └── tasks/+page.svelte      # Halaman manajemen tugas
├── package.json                    # Konfigurasi script dan dependensi
└── vite.config.js                  # Konfigurasi Vite & SvelteKit
```

---

## Panduan Instalasi & Cara Menjalankan Aplikasi

### Prasyarat
- [Deno](https://deno.com/) (v2.x atau terbaru)
- Akun dan proyek [Supabase](https://supabase.com/)

### 1. Clone Repositori

```sh
git clone https://github.com/fauzan-rizky/ALOR-CSFEST.git
cd ALOR-CSFEST
```

### 2. Setup Database & Autentikasi Supabase

1. Buat proyek baru di [supabase.com](https://supabase.com).
2. Buka menu **SQL Editor** di dashboard Supabase, lalu salin dan jalankan seluruh isi berkas `supabase/schema.sql` untuk membuat tabel `members`, `tasks`, index, serta kebijakan RLS.
3. Buka menu **Authentication → Users**, lalu buat minimal satu akun pengguna (email & password) untuk login pengurus/juri.
4. Buka menu **Project Settings → API** dan salin **Project URL** serta **Anon / Publishable Key**.

### 3. Konfigurasi Environment Variables

Buat berkas `.env` di direktori utama (*root*) proyek dan isi kredensial Supabase Anda:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Instalasi Dependensi

```sh
deno install
```

### 5. Menjalankan Aplikasi (Mode Pengembangan)

```sh
deno task dev
```

Setelah server berjalan, buka browser dan akses alamat lokal yang ditampilkan pada terminal (umumnya `http://localhost:5173`).

### 6. Pengujian & Production Build

Untuk menjalankan unit test dan membangun versi produksi:

```sh
# Menjalankan unit test
deno test

# Membangun aplikasi untuk produksi
deno task build

# Pratinjau hasil build produksi secara lokal
deno task preview
```

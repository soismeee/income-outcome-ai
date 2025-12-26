# TrackDuit - Personal Finance Assistant 💰

TrackDuit adalah aplikasi pencatat keuangan pribadi berbasis web yang membantu Anda melacak pemasukan, pengeluaran, mengatur budget, dan memantau tujuan keuangan Anda. Aplikasi ini dibangun dengan teknologi web modern untuk memberikan pengalaman pengguna yang responsif dan interaktif.

## 🚀 Fitur Utama

*   **Pencatatan Transaksi**: Catat pemasukan dan pengeluaran dengan mudah.
*   **Kategori Kustom**: Buat dan kelola kategori transaksi sesuai kebutuhan, lengkap dengan ikon dan warna pilihan.
*   **Manajemen Budget**: Atur batasan pengeluaran bulanan per kategori agar keuangan tetap terkontrol.
*   **Tujuan Keuangan (Financial Goals)**: Tetapkan target tabungan (misal: beli gadget, liburan) dan pantau progresnya.
*   **Laporan Visual**: Lihat ringkasan keuangan dan grafik pengeluaran yang informatif.
*   **Export Laporan**: Unduh laporan keuangan dalam format PDF.
*   **Multi-Tema**: Dukungan mode terang (Light Mode) dan gelap (Dark Mode).

## 🛠️ Teknologi yang Digunakan

**Frontend:**
*   [Vue.js 3](https://vuejs.org/) (Script Setup)
*   [Vite](https://vitejs.dev/) - Build tool yang super cepat.
*   [CSS Variables](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties) - Styling modern dan responsif.
*   [Lucide Vue](https://lucide.dev/) - Ikon yang cantik dan konsisten.
*   [Axios](https://axios-http.com/) - HTTP Client.

**Backend:**
*   [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/) - Server API.
*   [Knex.js](https://knexjs.org/) - SQL Query Builder.
*   [MySQL / MariaDB](https://mariadb.org/) - Database.
*   [JWT (JsonWebToken)](https://jwt.io/) - Autentikasi aman.

---

## 💻 Cara Install & Menjalankan Aplikasi

Ikuti langkah-langkah berikut untuk menjalankan aplikasi ini di komputer lokal Anda.

### Prasyarat
Pastikan Anda sudah menginstal:
*   [Node.js](https://nodejs.org/) (versi 16 atau lebih baru)
*   Database MySQL atau MariaDB (misal via XAMPP atau Laragon)

### 1. Clone Repository

```bash
git clone https://github.com/username/income-outcome-ai.git
cd income-outcome-ai
```

### 2. Setup Database

1.  Buat database baru di MySQL/MariaDB dengan nama `trackduit` (atau sesuaikan dengan konfigurasi Anda).
2.  Pastikan service database Anda sudah berjalan.

### 3. Setup Backend (Server)

Masuk ke folder server dan install dependencies:

```bash
cd server
npm install
```

**Konfigurasi Environment:**
Duplikasi file `.env.example` (jika ada) atau buat file `.env` baru di dalam folder `server/` dengan isi sebagai berikut:

```env
PORT=5000
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=trackduit
JWT_SECRET=rahasia_super_aman_ganti_ini
JWT_EXPIRES_IN=7d
```

**Migrasi & Seeding Data:**
Jalankan perintah berikut untuk membuat tabel dan mengisi data awal:

```bash
# Jalankan migrasi (membuat tabel)
npm run migrate

# Jalankan seed (mengisi data default & demo user)
npm run seed
```

**Jalankan Server:**

```bash
npm run dev
```
Server akan berjalan di `http://localhost:5000`.

### 4. Setup Frontend (Client)

Buka terminal baru, kembali ke root folder proyek, lalu install dependencies frontend:

```bash
# Jika Anda masih di folder server:
cd ..

npm install
```

**Konfigurasi Environment:**
Buat file `.env` di root folder proyek (sejajar dengan `vite.config.js`) jika belum ada:

```env
VITE_API_URL=http://localhost:5000/api
```

**Jalankan Frontend:**

```bash
npm run dev
```
Aplikasi frontend akan berjalan (biasanya di `http://localhost:5173`). Buka URL tersebut di browser Anda.

---

## 🔑 Akun Demo

Jika Anda telah menjalankan seeding (`npm run seed`), Anda bisa login menggunakan akun demo berikut:

*   **Email**: `demo@example.com`
*   **Password**: `password123`

Atau Anda bisa mendaftar akun baru melalui halaman Registrasi.

---

## 📄 Lisensi

[MIT](https://choosealicense.com/licenses/mit/)

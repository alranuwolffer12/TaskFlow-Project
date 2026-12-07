# TaskFlow

> Organize Your Tasks, Stay Productive.

TaskFlow adalah aplikasi manajemen tugas berbasis web untuk mencatat, mengatur, dan memantau tugas berdasarkan project, prioritas, status, dan deadline. Dibuat sebagai tugas mandiri magang Web Technologies sekaligus proyek portofolio.

## Fitur

- Autentikasi: register, login, logout (token dengan Laravel Sanctum)
- Dashboard: total tugas, tugas sedang dikerjakan, tugas selesai, dan tugas terbaru
- Manajemen project: tambah, lihat, ubah, hapus
- Manajemen tugas: tambah, lihat, ubah, hapus, dengan project, prioritas (Low/Medium/High), status (To Do/In Progress/Completed), dan deadline
- Filter tugas berdasarkan status dan project
- Setiap pengguna hanya dapat mengakses data miliknya sendiri
- Tampilan responsive (desktop, tablet, smartphone)

## Teknologi

| Bagian | Teknologi |
|---|---|
| Backend | Laravel 12, PHP, Laravel Sanctum, REST API |
| Frontend | React.js, Vite, Tailwind CSS, Axios, React Router |
| Database | MySQL |

## Struktur Folder

```
TaskFlow/
├── backend/    # Laravel (REST API)
├── frontend/   # React + Vite
└── README.md
```

## Prasyarat

- PHP 8.2 atau lebih baru
- Composer
- Node.js 18 atau lebih baru dan npm
- MySQL

## Instalasi Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Atur koneksi database di `backend/.env` (`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`), lalu:

```bash
php artisan migrate
php artisan serve
```

Backend berjalan di `http://localhost:8000`.

## Instalasi Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Pastikan `VITE_API_URL` di `frontend/.env` menunjuk ke alamat backend, misalnya `http://localhost:8000/api`. Frontend berjalan di `http://localhost:5173`.

## Menjalankan Pengujian

Buat database khusus testing (misalnya `taskflow_testing`) dan sesuaikan `phpunit.xml`, lalu:

```bash
cd backend
php artisan test
```

## Endpoint API

| Method | URL | Keterangan |
|---|---|---|
| POST | `/api/register` | Daftar akun |
| POST | `/api/login` | Login |
| POST | `/api/logout` | Logout (auth) |
| GET | `/api/user` | Data user login (auth) |
| GET, POST | `/api/projects` | Daftar dan buat project (auth) |
| GET, PUT, DELETE | `/api/projects/{id}` | Detail, ubah, hapus project (auth) |
| GET, POST | `/api/tasks` | Daftar (filter `status`, `project_id`) dan buat task (auth) |
| GET, PUT, DELETE | `/api/tasks/{id}` | Detail, ubah, hapus task (auth) |

## Catatan Keamanan

Semua query dibatasi pada pemilik data. Mengakses project atau task milik orang lain menghasilkan `404`, dan membuat task di project orang lain ditolak validasi.

## Lisensi

Proyek ini dibuat untuk keperluan pembelajaran.
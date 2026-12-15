# code-of-hammurabi-jwt

Aplikasi **Code of Hammurabi** — Monolit Hukum Babilonia. Tugas 11: JWT Auth + Keamanan Dasar.

Backend NestJS 12 + Prisma/PostgreSQL, frontend React 19 + Vite. Satu resource CRUD titah hukum (`laws`), dengan registrasi/login bcrypt, JWT 15 menit, guard, Helmet, dan rate limiting login (5 percobaan/60 detik).

## Struktur

- `backend/` — NestJS API, Prisma schema/migrasi, unit dan e2e test.
- `frontend/` — React + Vite SPA.
- `docs/laporan.pdf` — laporan 8 halaman: bukti (gambar 1–6) dan penjelasan singkat satu halaman.
- `docs/laporan.md` — sumber laporan.
- `docs/assets/` — gambar laporan; `docs/screenshots/` — tangkapan penuh; `docs/network-log.json`, `docs/users-table.txt` — bukti mentah.

## Menjalankan

Prasyarat: Node.js 20+ dan PostgreSQL 19 (sesuaikan dengan server Anda).

Backend:

```bash
cd backend
npm install
copy .env.example .env
# isi DATABASE_URL dan JWT_SECRET (minimal 32 karakter)
npx prisma migrate dev
npm run start:dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`; backend berjalan di `http://localhost:3002`.

## API

| Method | Path | Auth | Catatan |
|---|---|---|---|
| POST | `/auth/register` | — | `name`, `email`, `password`; password di-hash bcrypt |
| POST | `/auth/login` | — | Menerbitkan `accessToken` JWT (15 menit); batas 5/60 detik |
| GET | `/auth/me` | Bearer | Data user aktif |
| GET | `/laws` | Bearer | Daftar titah (opsional filter `caste`) |
| POST | `/laws` | Bearer | Tambah titah |
| GET | `/laws/:id` | Bearer | Detail titah |
| PATCH | `/laws/:id` | Bearer | Ubah titah |
| DELETE | `/laws/:id` | Bearer | Hapus titah |

Endpoint privat memakai header `Authorization: Bearer <accessToken>`. Tanpa token atau token tidak valid, server mengembalikan `401 Unauthorized`.

## Uji

```bash
cd backend
npm test          # 16 unit test
npm run test:e2e  # 7 e2e test (perlu database dan migrasi)
```

## Laporan

Buka `docs/laporan.pdf`. Bukti utama: login 200 dan `accessToken`, `/laws` 200 dengan header Authorization, `/laws` 401 tanpa token, tabel `users.passwordHash` dengan bcrypt `$2b$10$`, lima percobaan 401 lalu percobaan ke-6 `429` dengan `Retry-After`, serta security header Helmet pada respons 429.

## Catatan

`JWT_SECRET` dan `DATABASE_URL` hanya di `.env` (tidak di-commit). Gunakan kredensial lokal; jangan commit file `.env`.

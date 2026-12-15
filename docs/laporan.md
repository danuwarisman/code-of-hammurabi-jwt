# Tugas 11 — JWT Auth + Keamanan Dasar

**Aplikasi:** Code of Hammurabi — Monolit Hukum Babilonia  
**Stack:** NestJS 12, React 19, PostgreSQL 19 (Prisma), bcrypt, JWT, Helmet, Throttler  
**Repository:** [danuwarisman/code-of-hammurabi-jwt](https://github.com/danuwarisman/code-of-hammurabi-jwt) (branch `main`)  
**Tanggal:** 15 Desember 2026

## Ringkasan

Aplikasi ini mengelola satu resource CRUD, yaitu *titah hukum* (`laws`), dengan backend NestJS dan frontend React. Data disimpan di PostgreSQL melalui Prisma. Fitur autentikasi mencakup registrasi dan login dengan password yang di-hash bcrypt, penerbitan JWT saat login berhasil, dan proteksi endpoint privat dengan guard custom. Keamanan dasar ditambah dengan header Helmet, CORS terbatas, validasi input global, serta rate limiting pada endpoint login.

Yang dibuktikan dalam laporan ini:

1. Registrasi dan login berjalan; password tidak disimpan sebagai plaintext (bukti terminal `docs/evidence/users-table.txt`).
2. Login menghasilkan `accessToken`; token dikirim pada header `Authorization` dengan awalan `Bearer` untuk endpoint privat (bukti terminal `docs/evidence/network.txt`).
3. Endpoint `/laws` menolak request tanpa token atau token tidak valid dengan `401 Unauthorized` (bukti terminal `docs/evidence/network.txt`).
4. Login dibatasi 5 percobaan per menit; percobaan ke-6 mendapat `429 Too Many Requests` (bukti terminal `docs/evidence/rate-limit.txt`).
5. Respons 429 tetap memuat security header Helmet (CSP, `X-Content-Type-Options`, `X-Frame-Options`, HSTS, dan sebagainya) — bukti di `docs/evidence/rate-limit.txt`.

## Link Repository

- GitHub: https://github.com/danuwarisman/code-of-hammurabi-jwt
- Branch: `main`
- Isi: `backend/` (NestJS + Prisma), `frontend/` (React + Vite), `docs/` (laporan, bukti, dan screenshot).

## Cara Menjalankan

Backend:

```bash
cd backend
npm install
copy .env.example .env
# isi DATABASE_URL dan JWT_SECRET (JWT_SECRET minimal 32 karakter)
npx prisma migrate dev
npm run start:dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`, daftar akun baru, lalu masuk. Backend berjalan di `http://localhost:3002` dan memerlukan PostgreSQL pada port 5432 dengan database `hammurabi_db`.

Untuk uji:

```bash
cd backend
npm test          # unit test
npm run test:e2e  # e2e (butuh database dan migration)
```

## Bukti JWT Auth

### Sesi terautentikasi dan data titah

![Dashboard saat login](assets/01-dashboard-top.png)

**Gambar 1 — Dashboard setelah login.** Navbar menampilkan “Halo, Demo JWT” dan tombol Keluar; banner status backend menyatakan terhubung ke NestJS API; bagian sosial dan hero aplikasi tampil normal.

![Form dan daftar titah](assets/02-dashboard-laws.png)

**Gambar 2 — Form dan daftar titah.** Form `POST` untuk menambahkan titah, serta empat kartu pasal (196, 23, 117, 229) dengan akses ubah dan hapus. Ini menunjukkan resource CRUD berjalan sesudah autentikasi.

### Aliran token: login 200, `/laws` 200, lalu 401 tanpa token

**Bukti terminal — aliran token.** `docs/evidence/network.txt` memuat `POST /auth/register` 201, `POST /auth/login` 200 dengan `accessToken` (redacted), `GET /laws` 200 dengan header `Authorization: Bearer ***`, `GET /laws` 401 tanpa token, dan `POST /laws` 201. Respons login memuat `tokenType: "Bearer"` dan `expiresIn: 900`; token tidak ditampilkan apa pun di log.

Alurnya: `AuthService.login` memverifikasi password dengan `bcrypt.compare`, lalu menandatangani JWT berisi `sub`, `email`, dan `name` selama 15 menit. Frontend menyimpan token di `localStorage` dan menyisipkannya otomatis di header request. `JwtAuthGuard` memverifikasi tanda token sebelum controller dijalankan; bila token tidak ada, tidak berformat Bearer, tidak valid, atau kedaluwarsa, guard melepas `UnauthorizedException` (HTTP 401).

## Bukti Keamanan Dasar

### Tabel `users`: password ber-hash bcrypt

**Bukti terminal — tabel `users`.** `docs/evidence/users-table.txt` menampilkan dua baris; kolom `passwordHash` memuat hash bcrypt dengan awalan `$2b$10$` (cost 10), bukan password plaintext. Login tetap berhasil karena `bcrypt.compare()` membandingkan password input dengan hash di sisi server.

### Rate limiting 429 dan security header

**Bukti terminal — rate limit.** `docs/evidence/rate-limit.txt` memuat lima percobaan login yang semuanya HTTP 401, lalu percobaan ke-6 HTTP `429 Too Many Requests` dengan `Retry-After: 60` dan security header Helmet (CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Strict-Transport-Security`, dan sebagainya).

Limiter login diatur `5` permintaan per `60000` ms di `AuthController.login`; limiter global aplikasi `100` per menit di `AppModule`. Throttler dipasang sebagai guard global (`APP_GUARD`), sehingga pembatasan tidak hanya bergantung pada satu endpoint.

## Penjelasan Singkat (maksimal 1 halaman)

### JWT Auth

Registrasi di `AuthService.register` menormalkan email, memeriksa keunikan, lalu menyimpan `bcrypt.hash(password, 10)` pada kolom `passwordHash`. Login di `AuthService.login` mencari user berdasarkan email, membandingkan password dengan hash menggunakan `bcrypt.compare`, dan bila cocok menandatangani JWT berisi `sub`, `email`, dan `name` dengan `JwtService.signAsync` (masa berlaku 15 menit). Respons login hanya memuat data publik (`id`, `email`, `name`, `createdAt`) dan token, bukan hash.

Proteksi ada di `JwtAuthGuard`: guard membaca header `Authorization`, memastikan awalan `Bearer `, memverifikasi tanda token dengan `JwtService.verifyAsync`, dan menempelkan payload ke `request.user`. `LawsController` memasang guard pada level kelas, sehingga semua endpoint `/laws` (create, read, update, delete, stats) butuh token; `/auth/me` juga terproteksi. Request tanpa token, token invalid, atau token kedaluwarsa akan menghasilkan 401. Di frontend, `client.js` menyimpan token pada kunci `hammurabi_jwt`, menambahkan header `Authorization`, dan membersihkan token bila endpoint terproteksi menerima 401. `AuthPanel` mengelola form login/registrasi, sedangkan `App.jsx` memanggil `/auth/me` saat sesi dibuka dan memuat daftar titah hanya bila token dan user valid.

### Keamanan dasar

`main.ts` memasang `helmet()` untuk security header, membatasi CORS ke origin frontend dev (`localhost:5173` dan `127.0.0.1:5173`), dan memasang `ValidationPipe` global dengan `whitelist`, `forbidNonWhitelisted`, serta transformasi. `AppModule` menggunakan `ThrottlerModule` (100 permintaan/menit) dan mendaftarkan `ThrottlerGuard` sebagai guard global. `AuthController.login` menurunkan batas menjadi 5 percobaan/60 detik melalui `@Throttle`; ke-6 mendapat 429 dengan `Retry-After`. Dengan begitu, serangan brute force pada login tidak gratis dan respons kesalahan tetap membawa header keamanan.

### Mitigasi ancaman

| Ancaman | Mitigasi di aplikasi | Lokasi |
|---|---|---|
| SQL Injection | Prisma memakai query terparameter; tidak ada `$queryRaw` atau penyisipan string SQL. Filter `caste` dan parameter ID dijalankan sebagai argumen Prisma, bukan concatenasi SQL. | `LawsService`, `PrismaService` |
| XSS | React me-escape nilai yang di-render sebagai teks; teks titah tidak dipasang dengan `dangerouslySetInnerHTML`. Helmet CSP membatasi sumber skrip/asset. | `LawCard`, `LawList`, `main.ts` |
| CSRF | JWT dikirim pada header `Authorization`, bukan cookie, sehingga tidak ada kredensial otomatis yang terlanjur terkirim lintas situs. CORS dibatasi origin frontend dan header `Authorization` diizinkan secara eksplisit. | `client.js`, `main.ts` |

Pendekatan ini menunjukkan bahwa autentikasi dan otorisasi dipisah: guard menentukan siapa yang boleh memanggil endpoint, sementara layanan tetap memvalidasi data. Token singkat (15 menit) mengurangi risiko jika bocor, dan password tidak pernah keluar sebagai hash ke klien.

## Kesimpulan

Tugas 11 terselesaikan dengan alur JWT yang berfungsi penuh, guard yang menolak request tanpa/invalid token, bcrypt untuk password, Helmet untuk header keamanan, dan Throttler untuk membatasi login. Bukti dashboard screenshot asli ada di `docs/screenshots/02_dashboard_logged_in.png`; aliran token, tabel users, dan rate limit berupa log terminal asli di `docs/evidence/`. Tidak ada halaman HTML/PNG buatan yang dipakai sebagai bukti.

## Lampiran: Uji dan File Kunci

- Unit test: `npm test` — 16 tes lulus (termasuk `auth.service.spec.ts` untuk hash, duplikat email, password salah, token, dan `me`).
- E2E: `npm run test:e2e` — 7 tes lulus (registrasi, login, 401 tanpa token, `/laws` dengan token, token invalid, dan duplikat email).
- File kunci backend: `src/auth/auth.service.ts`, `src/auth/auth.controller.ts`, `src/auth/jwt-auth.guard.ts`, `src/auth/auth.module.ts`, `src/main.ts`, `src/app.module.ts`.
- File kunci frontend: `src/api/client.js`, `src/api/authApi.js`, `src/components/AuthPanel.jsx`, `src/App.jsx`.
- Bukti mentah: `docs/evidence/network.txt`, `docs/evidence/rate-limit.txt`, `docs/evidence/users-table.txt`; dashboard screenshot penuh di `docs/screenshots/02_dashboard_logged_in.png`.

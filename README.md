# Ingatin

**Ingatin** adalah aplikasi web kalender, to-do, dan pengingat harian responsif bergaya aplikasi mobile yang dibangun dengan **NestJS**, **Next.js (App Router)**, dan **PostgreSQL** untuk tugas **JWT Auth + Keamanan Dasar**.

> **Tagline**: Semua deadline dan rutinitasmu, satu tempat, tidak ada yang terlewat.

## Fitur Utama

- **Autentikasi JWT & Isolasi Data**: Register, login, profil `/auth/me`, dan isolasi penuh data per user (`404` untuk resource milik user lain).
- **Dashboard Bergaya Aplikasi Mobile**: Sapaan personal, kartu hero bergradien biru dengan countdown `HH:MM:SS` real-time + ilustrasi SVG asli, grid menu 4×2, kartu statistik pastel (streak, XP harian, progres tugas), kutipan produktivitas harian, dan bottom navigation pil di HP / sidebar + mini kalender di desktop.
- **CRUD Tugas & Subtugas**: Prioritas, kategori berwarna, link aman (`http`/`https`), tugas berulang (`daily`, `weekdays`, `weekly`, `monthly`), tunda `+1 hari` (snooze), serta checklist subtugas.
- **Kalender Bulanan**: Grid 7 kolom (Senin–Minggu) dengan indikator titik berwarna per kategori dan panel/bottom-sheet daftar tugas per tanggal.
- **Template Rutinitas**: Paket satu klik untuk **Programmer**, **Mahasiswa**, dan **Pekerja Kantor** dengan pilihan item dan penyesuaian jam.
- **Pengingat In-App & Gamifikasi**: Polling pengingat tiap 60 detik, badge lonceng, izin opsional Browser Notification API, XP (`+15` tepat waktu, `+5` terlambat, `+10` bonus harian), Level, Streak zona `Asia/Jakarta`, serta grafik statistik 7 hari terakhir.

## Struktur Repositori

```text
ingatin/
  backend/            # API NestJS + TypeScript + TypeORM + PostgreSQL
  frontend/           # Web App Next.js (App Router) + TypeScript + Tailwind CSS
  docs/BUKTI.md       # Panduan pengambilan screenshot bukti keamanan & JWT
  docker-compose.yml  # PostgreSQL 15 untuk pengembangan lokal
  .env.example        # Contoh environment Docker Compose
  README.md
```

## Cara Menjalankan

### 1. Siapkan Database PostgreSQL

**Opsi A — Docker Compose**

```bash
cp .env.example .env
docker compose up -d
```

**Opsi B — PostgreSQL Lokal**

Pastikan layanan PostgreSQL aktif di port `5432`, lalu buat database:

```sql
CREATE DATABASE ingatin;
```

### 2. Backend (`port 3001`)

```bash
cd backend
cp .env.example .env
# Sesuaikan DATABASE_USER, DATABASE_PASSWORD, DATABASE_NAME, dan JWT_SECRET
npm install
npm run build
npm run seed          # Mengisi akun demo & 16 tugas contoh
npm run start:dev
```

### 3. Frontend (`port 3000`)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

### Akun Demo

- **Email**: `demo@ingatin.test`
- **Password**: `Demo12345`

*(Atau klik tombol **"Isi Akun Demo"** langsung di halaman `/login`.)*

## Daftar Endpoint Ringkas (`/api`)

| Method | Path | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Publik | Cek status server & koneksi database |
| `POST` | `/api/auth/register` | Publik | Buat akun baru, hash bcrypt, seed 3 kategori default |
| `POST` | `/api/auth/login` | Publik (throttle 5/menit) | Verifikasi bcrypt, kembalikan `accessToken` + user |
| `GET` | `/api/auth/me` | Privat (`JwtAuthGuard`) | Profil user, level, XP, dan streak |
| `GET` | `/api/tasks` | Privat | Daftar tugas (filter `from`, `to`, `categoryId`, `status`, `priority`, `q`) |
| `GET` | `/api/tasks/summary` | Privat | Ringkasan hari ini & tugas terdekat untuk hero countdown |
| `GET` | `/api/tasks/stats` | Privat | Statistik penyelesaian 7 hari terakhir & per kategori |
| `POST` | `/api/tasks` | Privat | Buat tugas beserta subtugas awal |
| `GET/PATCH/DELETE` | `/api/tasks/:id` | Privat | Detail, ubah, hapus tugas milik sendiri (`404` jika milik user lain) |
| `PATCH` | `/api/tasks/:id/complete` | Privat | Tandai selesai, hitung XP & streak, buat kejadian berulang |
| `PATCH` | `/api/tasks/:id/snooze` | Privat | Geser deadline +1 hari |
| `POST/PATCH/DELETE` | `/api/tasks/:id/subtasks` | Privat | Kelola checklist subtugas |
| `GET/POST/PATCH/DELETE` | `/api/categories` | Privat | CRUD kategori berwarna per user |
| `GET` | `/api/templates` | Privat | Daftar template rutinitas statis |
| `POST` | `/api/templates/:key/apply` | Privat | Salin item rutinitas terpilih menjadi tugas user |

## Keamanan (Ringkasan Implementasi)

1. **Hashing Password (`bcrypt`)**: `AuthService.register` di `backend/src/auth/auth.service.ts` meng-hash password dengan `bcrypt.hash(..., 10)`. Kolom `passwordHash` di `backend/src/users/user.entity.ts` diberi `select: false`, dan mapper `toPublicUser` di `backend/src/users/users.service.ts` memastikan hash tidak pernah muncul di response.
2. **JWT & `JwtAuthGuard`**: `AuthService.login` menandatangani payload `{ sub: userId, email }` memakai `JwtService.signAsync` (`JWT_SECRET` & `JWT_EXPIRES_IN` di `backend/src/auth/auth.module.ts`). Seluruh endpoint privat dilindungi `JwtAuthGuard` (`backend/src/auth/jwt-auth.guard.ts`) dan `JwtStrategy` (`backend/src/auth/jwt.strategy.ts`) yang mengekstrak `Authorization: Bearer <token>`. Request tanpa token atau dengan token tidak valid membalas `401 Unauthorized`.
3. **Header Keamanan (`helmet`)**: `configureApp` di `backend/src/app.setup.ts` (dipanggil dari `backend/src/main.ts`) memasang `app.use(helmet())` untuk menambahkan header seperti `X-Content-Type-Options: nosniff` dan `Content-Security-Policy` dasar.
4. **Rate Limiting (`@nestjs/throttler`)**: `backend/src/app.module.ts` memasang `ThrottlerModule` global (`100` request/menit) lewat `APP_GUARD`, dan `AuthController.login` (`backend/src/auth/auth.controller.ts`) memasang `@Throttle({ default: { limit: 5, ttl: 60000 } })` untuk menahan serangan brute-force (`429 Too Many Requests`).
5. **Validasi Ketat & CORS**: `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` di `backend/src/app.setup.ts` menolak properti tak dikenal, sementara DTO di `backend/src/**/dto/*.ts` memvalidasi panjang, tipe, dan format. CORS dibatasi hanya ke `FRONTEND_URL`.
6. **Mitigasi SQL Injection**: Seluruh query database menggunakan TypeORM Repository dan `QueryBuilder` berparameter bernama (misal `:userId`, `:email`, `:q`), tanpa penggabungan string SQL manual. Parameter route `:id` divalidasi dengan `ParseUUIDPipe`.
7. **Mitigasi XSS**: React/Next.js melakukan escaping output secara default dan tidak ada penggunaan `dangerouslySetInnerHTML`. Field `link` divalidasi di backend (`@IsUrl({ protocols: ['http', 'https'] })`) maupun frontend agar menolak skema `javascript:`. *(Catatan: token pada aplikasi tugas ini disimpan di `localStorage`; untuk sistem produksi berisiko tinggi disarankan memakai cookie `HttpOnly; Secure; SameSite` agar kebal terhadap pencurian token via XSS.)*

## Pengujian & Verifikasi

```bash
# Backend: build, lint, unit test, dan e2e test
cd backend
npm run build
npm run lint
npm test
npm run test:e2e

# Frontend: lint dan production build
cd frontend
npm run lint
npm run build
```

# Panduan Pengambilan Bukti Tugas (JWT Auth + Keamanan Dasar)

Dokumen ini berisi perintah dan langkah praktis untuk mengambil screenshot seluruh bukti yang diminta pada bagian laporan tugas.

> Pastikan backend berjalan di `http://localhost:3001`, frontend berjalan di `http://localhost:3000`, dan seeder sudah dijalankan (`npm run seed`).

---

## 1. Response Login Berisi `accessToken` (DevTools / curl)

**Lewat Browser DevTools:**
1. Buka `http://localhost:3000/login` lalu buka **DevTools (`F12`) → Network → Fetch/XHR**.
2. Klik **Isi Akun Demo** lalu klik **Masuk**.
3. Klik request `login` (`POST /api/auth/login`) → tab **Response** untuk melihat `accessToken` dan data `user` tanpa `passwordHash`.
![](image.png)

**Lewat PowerShell (`curl.exe`):**
```powershell
curl.exe -i -X POST http://localhost:3001/api/auth/login `
  -H "Content-Type: application/json" `
  -d "{\"email\":\"demo@ingatin.test\",\"password\":\"Demo12345\"}"
```

---

## 2. Request `/api/tasks` dengan Header `Authorization: Bearer ...`

**Lewat Browser DevTools:**
1. Setelah login, buka halaman `/tasks`.
2. Di tab **Network**, klik request `tasks` (`GET /api/tasks?...`) → tab **Headers → Request Headers** untuk menampilkan `Authorization: Bearer eyJ...`.
![](image-1.png)

**Lewat PowerShell:**
```powershell
$login = Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/auth/login" `
  -ContentType "application/json" `
  -Body '{"email":"demo@ingatin.test","password":"Demo12345"}'

curl.exe -i http://localhost:3001/api/tasks `
  -H "Authorization: Bearer $($login.accessToken)"
```

---

## 3. Response `401 Unauthorized` Tanpa Token

```powershell
curl.exe -i http://localhost:3001/api/tasks
```
Output yang diharapkan: `HTTP/1.1 401 Unauthorized` dengan pesan `{"message":"Unauthorized","statusCode":401}`.
![](image-2.png)

---

## 4. Header Keamanan `helmet` pada Response Backend

```powershell
curl.exe -I http://localhost:3001/api/health
```
Header yang muncul antara lain:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Content-Security-Policy: ...`
- `Referrer-Policy: no-referrer`
![](image-3.png)
![](image-4.png)


---

## 5. Response `429 Too Many Requests` Setelah Login Salah Berulang

Jalankan 6 kali percobaan login salah dalam 1 menit:
```powershell
1..6 | ForEach-Object {
  Write-Output "=== Percobaan $_ ==="
  curl.exe -s -o $null -w "HTTP %{http_code}`n" -X POST http://localhost:3001/api/auth/login `
    -H "Content-Type: application/json" `
    -d '{"email":"demo@ingatin.test","password":"SalahPassword1"}'
}
```
Percobaan ke-1 sampai ke-5 membalas `401`, sedangkan percobaan ke-6 membalas `429`.
![](image-6.png)


---

## 6. Bukti Isolasi Data Antar User (`404`)

1. Daftar user baru via `POST /api/auth/register` untuk mendapatkan token User B.
2. Gunakan token User B untuk mengakses ID tugas milik akun demo (`GET /api/tasks/<taskIdDemo>`).
3. Server membalas `404 Not Found` (`Tugas tidak ditemukan`).
![](image-9.png)


---

## 7. Bukti Tabel `users` di Database dengan `passwordHash` Ter-hash

Buka DBeaver / pgAdmin pada database `ingatin`, atau jalankan lewat `psql.exe`:
```sql
SELECT id, name, email, password_hash, total_xp, current_streak, created_at
FROM users
ORDER BY created_at DESC;
```
Pastikan nilai `password_hash` diawali `$2b$10$...` (bukan plaintext).
![](image-5.png)


---

## 8. Screenshot UI Versi HP & Desktop

- Buka `http://localhost:3000` di Chrome DevTools Device Toolbar:
  - **HP**: lebar `390px` (atau `375px`) — menampilkan header, kartu hero biru bercountdown, menu 4×2, 3 kartu statistik pastel, kutipan harian, dan bottom nav pil melayang.
  ![](image-8.png)
  
  - **Desktop**: lebar `1280px` — menampilkan sidebar kiri, kolom utama di tengah, serta mini kalender + daftar tugas di kolom kanan.
  ![](image-7.png)
  

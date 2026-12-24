# PRD — WizzMaps

**Versi:** 2.1 (Lean — Tanpa Supabase, Atomic Design, Next.js 16.5.3)  
**Tanggal:** 18 Desember 2026  
**Target Pengguna:** 1 Surveyor lapangan (harian) + 1 Developer (pemantauan & maintenance)  
**Target Perangkat:** Smartphone Android *low-spec* (RAM 2–4 GB, browser Chrome/Chromium, koneksi seluler tidak stabil)  
**Target Biaya:** Free Plan selamanya ($0/bulan)

---

## 1. Ringkasan Produk

**WizzMaps** adalah Progressive Web App (PWA) super ringan untuk mengubah foto lokasi kerja (utamanya format **Timemark**) menjadi **link Google Maps yang otomatis membuka aplikasi Google Maps**.

Masalah yang diselesaikan:
- Surveyor mengunjungi **20–30 rumah/hari** berdasarkan foto lokasi dari kantor pusat.
- Input manual alamat/koordinat dari foto ke Google Maps rawan salah ketik dan lambat.
- HP *low-spec* tidak kuat menjalankan OCR lokal berat di browser (mis. Tesseract.js).

Prinsip inti v2.1:
- **Tanpa Database Eksternal (No Supabase)**: Untuk 1 surveyor + 1 developer, tidak diperlukan database cloud. Menghilangkan risiko *auto-pause* 7 hari dan memangkas kerumitan setup.
- **Zero Photo Retention**: Foto asli **tidak disimpan permanen** di server maupun `localStorage`. Yang diproses hanya buffer sementara di memori server untuk OCR.
- **Koordinat GPS = Prioritas Utama**: Link Google Maps selalu memprioritaskan koordinat GPS dibanding teks alamat watermark, karena di lapangan teks alamat, label mini-map, dan nomor pintu/RT/RW kadang berbeda.
- **Low-Spec First**: Kompresi & *cropping* dilakukan ringan di *client*, lalu OCR dijalankan di *server* melalui API gratis agar HP tidak lag, panas, atau kehabisan RAM.
- **Security by Default**: Hanya bisa diakses oleh 2 kredensial privat (`surveyor` & `dev`), tanpa pendaftaran publik, API key OCR hanya di server, signed HTTP-only cookie, dan validasi *magic bytes* pada setiap upload.

---

## 2. Stack Teknologi (Sudah Terpasang di Project)

| Layer | Teknologi | Status / Free Tier | Alasan |
| --- | --- | --- | --- |
| **Framework** | Next.js `16.5.3` (App Router, **tanpa `src/`**), React `19.3.1` | Terpasang | Active LTS terbaru, sudah ter-patch dari CVE kritis & tinggi (Desember 2026). |
| **Bahasa** | TypeScript `^5` (`strict: true`, alias `@/*` → `./*`) | Terpasang | Menjaga keamanan tipe & mencegah bug runtime. |
| **Styling** | Tailwind CSS `3.4.19` + PostCSS dan Autoprefixer | Terpasang | CSS ditargetkan ke Chrome 101 untuk HP pengguna. Dukungan aplikasi di versi tersebut perlu diuji langsung. |
| **Arsitektur UI** | **Atomic Design** (`atoms` → `molecules` → `organisms` → `templates`) | Folder siap | Modular, DRY, mudah dirawat oleh AI agent. |
| **State & Validasi** | **`useReducer` + `useState`** (tanpa Redux/Zustand) + **`zod`** | `zod` di-install Fase 1 | Bundle sangat kecil; `zod` memvalidasi input API, form, & `localStorage`. |
| **Auth Privat** | Session cookie HTTP-only ter-sign (HMAC-SHA256) + env variable | Gratis, 0 service luar | Cukup untuk 2 peran: `surveyor` & `dev` (tanpa signup publik). |
| **Penyimpanan Lokal** | `localStorage` browser HP (teks/JSON saja, maks 200 entri) | Gratis, instan | Riwayat harian 20–30 rumah (**bukan file foto**). |
| **Mesin OCR** | OCR.space Free API (via `app/api/ocr`) | 25.000 req/bulan, 500 req/hari, maks 1 MB/file | Akurat untuk teks watermark cetak bersih; tidak membebani CPU/RAM HP. |
| **Reverse Geocoding (Opsional)** | OpenStreetMap Nominatim (via `app/api/reverse-geocode`) | Gratis (maks 1 req/detik + `User-Agent` valid) | Pencocokan alamat link Maps vs alamat foto tanpa billing Google Cloud. |
| **Hosting** | Vercel Hobby (atau Cloudflare Pages/Workers) | Free plan | Sangat lega untuk 1 surveyor + 1 developer. |
| **Link Maps** | Google Maps URLs (`api=1`) | Gratis, tanpa API key | Universal link Android/iOS: otomatis membuka aplikasi Google Maps jika terpasang. |

> **Jalur Upgrade Masa Depan:** Jika surveyor bertambah menjadi 2+ orang dan butuh sinkronisasi antar HP secara *real-time*, tambahkan **Supabase** (Auth + PostgreSQL + RLS).

---

## 3. Struktur Folder Project (Root `app/`, Atomic Design)

```text
scripts/                            # hash-password.mjs untuk membuat salt:hash
app/
├── (auth)/login/                   # halaman /login
├── (app)/locations/                # halaman /locations (riwayat localStorage)
├── (app)/status/                   # halaman /status (khusus role 'dev')
├── api/
│   ├── auth/login/                 # POST login + rate limit
│   ├── auth/logout/                # POST logout
│   ├── ocr/                        # POST OCR.space server-side
│   └── reverse-geocode/            # POST Nominatim OSM server-side
├── components/
│   ├── atoms/                      # Button, Input, Badge, Alert, Spinner
│   ├── molecules/                  # PhotoPicker, StatusSelect, DateFilter, CoordinatesBadge
│   ├── organisms/                  # BatchQueueList, ExtractionCard, LocationCard, LoginForm, DevStatusPanel
│   └── templates/                  # AppShell, UploadTemplate, LocationsTemplate, StatusTemplate
├── lib/                            # auth, schemas, maps-url, timemark-parser, address-matcher, image-processor, file-security, rate-limit, app-metrics, local-history
├── store/                          # queue-reducer.ts, use-local-history.ts
├── types/                          # survey.ts
├── utils/                          # format-date.ts, share-whatsapp.ts, clipboard.ts
├── layout.tsx
├── page.tsx                        # halaman utama upload & antrean 1–10 foto
└── globals.css
```

---

## 4. Scope Fitur

### 4.1. MVP (Wajib Ada di v1)

#### F1 — Login Privat Sederhana (`surveyor` & `dev`)
- Login menggunakan `username` + `password` yang dicocokkan di server terhadap hash `scrypt` di environment variable:
  - 1 akun `surveyor` (pemakaian lapangan harian).
  - 1 akun `dev` (pemantauan & maintenance; akses `/status`).
- Tidak ada registrasi publik.
- Verifikasi password menggunakan `crypto.timingSafeEqual` pada hash `scrypt`.
- Session disimpan dalam cookie HTTP-only (`HttpOnly`, `SameSite=Lax`, `Secure` di produksi), ditandatangani HMAC-SHA256 dengan `SESSION_SECRET` (min 32 karakter).
- Proteksi route di layer server (`proxy.ts`/`middleware.ts` sesuai panduan Next.js `16.5.3`) **dan** verifikasi ulang cookie di setiap Route Handler `app/api/*`.

#### F2 — Upload Single & Batch (1–10 Foto)
- Input file mendukung galeri & kamera HP (`accept="image/jpeg,image/png,image/webp"`).
- Maksimal **10 foto per batch** (20–30 rumah/hari dapat dicicil per sesi).
- Pemrosesan **berurutan (concurrency = 1)** agar RAM HP *low-spec* tetap lega dan tidak menabrak *rate limit*.
- Pra-pemrosesan ringan di *client*:
  - Resize maks **1280 px** (sisi terpanjang).
  - Kompres JPEG kualitas `0.78–0.85` hingga **< 900 KB** (aman di bawah batas 1 MB OCR.space).
  - *Quick crop* ROI mode Timemark (45% bagian bawah foto); **fallback otomatis ke full image 1x** jika koordinat tidak ditemukan.
- Progress per item jelas (`Mengompres...`, `Membaca teks...`, `Mencocokkan alamat...`, `Siap`, atau `Perlu cek manual`).

#### F3 — Parser Ekstraksi Timemark (Toleran Data Tidak Lengkap)
Format standar Timemark (contoh sintetis):
```text
Minggu, 11 Oktober 2026
Jl Contoh Raya No. 10, Jakarta Selatan, DKI Jakarta 12530
6.123456°S, 106.123456°E
Catatan: Kunjungan Harian
Kode Foto: ABCDEF12345678
```
Aturan ekstraksi:
1. **Koordinat (Prioritas #1)**: format Timemark (`6.123456°S, 106.123456°E`, `S`/`W` negatif, `N`/`E` positif) dan desimal bertanda (`-6.123456, 106.123456`). Validasi rentang Indonesia (`lat` `-11.5`..`6.5`, `lng` `94.5`..`141.5`).
2. **Alamat Teks (Prioritas #2)**: baris antara tanggal dan koordinat.
3. **Metadata Opsional**: `photoCode` (`Kode Foto:`), `visitNoteRaw` (`Catatan:`), `photoTimestampText`. Jika sebagian tidak terbaca, **jangan gagal total** — tampilkan hasil parsial dan izinkan edit manual.

#### F4 — Generator Link Google Maps (Universal Deep Link)
Satu fungsi terpusat `buildGoogleMapsUrls()` di `app/lib/maps-url.ts`:
- **Langsung Navigasi (Utama)**: `https://www.google.com/maps/dir/?api=1&destination=<lat>%2C<lng>`
- **Lihat Pin (Sekunder)**: `https://www.google.com/maps/search/?api=1&query=<lat>%2C<lng>`
- **Fallback (Alamat saja)**: `https://www.google.com/maps/search/?api=1&query=<encodeURIComponent(address)>`
- Tombol **Salin Link**, **Buka Maps** (`target="_blank" rel="noopener noreferrer"`), dan **Share WhatsApp** (`https://wa.me/?text=...`).

#### F5 — Pencocokan Alamat (Non-Blocking)
- Panggil `POST /api/reverse-geocode` (Nominatim OSM, timeout 5 detik, *rate limit* 1 req/detik).
- Bandingkan kata kunci **nama jalan, kelurahan/kecamatan, kode pos** antara `photoAddress` dan `resolvedAddress`.
- Status: `matched` (Cocok) | `partial` (Periksa) | `mismatch` (Berbeda) | `unchecked` (Tidak dicek).
- Jika Nominatim lambat/gagal, **jangan menahan** tombol Buka Maps / Navigasi.

#### F6 — Riwayat Lokal (`localStorage`)
- Simpan teks/koordinat/link Maps saja (maks **200 entri terbaru**), divalidasi `zod` saat dibaca.
- Anti-duplikat berdasarkan `photoCode` (peringatan ringan jika pernah di-generate).
- Status kunjungan: `pending`, `visited`, `not_found`, `reschedule` + catatan lapangan manual.
- Tombol hapus riwayat lama / bersihkan semua.

#### F7 — Pemantauan Developer (`/status`, khusus role `dev`)
- Status kesiapan env (hanya `true`/`false`, **bukan nilainya**).
- Versi aplikasi & Node.js runtime.
- Statistik *in-memory* non-PII (jumlah request OCR/Geocode & error terakhir sejak server start).

#### F8 — PWA Ringan
- Web App Manifest + icon sederhana untuk *Add to Home Screen* di Android.

### 4.2. Out of Scope (v1)
- Database cloud (Supabase/Firebase/dll.).
- Penyimpanan permanen foto asli.
- Peta interaktif berat (Google Maps JS SDK / Leaflet).
- OCR offline Tesseract.js sebagai mesin utama.
- Redux / Zustand.

---

## 5. Kontrak API Internal

- **`POST /api/auth/login`**: validasi Zod `{ username, password }`, rate limit 5 gagal/15 menit per IP, verifikasi `scrypt` + `timingSafeEqual`, set cookie HTTP-only ter-sign (`wizzmaps_session`).
- **`POST /api/auth/logout`**: hapus cookie sesi.
- **`POST /api/ocr`**: wajib sesi valid, input `multipart/form-data` field `file` (maks 1 MB, validasi **magic bytes** JPEG/PNG/WebP), rate limit per user, timeout 12 detik ke OCR.space API (tanpa log buffer/alamat penuh), return hasil parser + Google Maps URLs.
- **`POST /api/reverse-geocode`**: wajib sesi valid, input Zod `{ latitude, longitude, photoAddress? }`, panggil Nominatim OSM (`accept-language=id`, `User-Agent` dari env, timeout 5 detik), return `{ resolvedAddress, matchStatus, matchReason }` (jika gagal return HTTP 200 dengan `matchStatus: "unchecked"`).

---

## 6. Kebutuhan Keamanan & Environment Variables

1. **Zero Secret Leak**: Tidak ada secret berawalan `NEXT_PUBLIC_`.
2. **Auth Hardening**: `scrypt` + `timingSafeEqual`, rate limit login, cookie `HttpOnly` + `SameSite=Lax` + `Secure` (prod) + HMAC-SHA256, verifikasi ulang di setiap API route.
3. **Upload Safety**: Batas 1 MB + cek *magic bytes* di server, tidak menulis file ke disk/storage.
4. **XSS & Open Redirect**: Tanpa `dangerouslySetInnerHTML`, allowlist ketat `https://www.google.com/maps/`, `rel="noopener noreferrer"`.
5. **Security Headers** di `next.config.ts`: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(self), microphone=(), geolocation=()`.

```env
SESSION_SECRET=ganti_dengan_random_string_minimal_32_karakter
SURVEYOR_USERNAME=surveyor
SURVEYOR_PASSWORD_HASH=scrypt_salt:hash
DEV_USERNAME=dev
DEV_PASSWORD_HASH=scrypt_salt:hash
OCR_SPACE_API_KEY=
NOMINATIM_USER_AGENT=WizzMaps/1.0 (internal-surveyor-app)
```

---

## 7. Roadmap Implementasi

1. **Fase 1 — Fondasi, Auth Privat & Security Headers**: install `zod`, security headers di `next.config.ts`, `app/lib/auth.ts`, `scripts/hash-password.mjs`, `/login`, `/api/auth/login`, `/api/auth/logout`, `.env.example`.
2. **Fase 2 — Pipeline Gambar, Keamanan Upload & OCR**: `file-security.ts`, `rate-limit.ts`, `image-processor.ts`, `timemark-parser.ts` + unit test, `app/api/ocr/route.ts`.
3. **Fase 3 — Google Maps Link & Pencocokan Alamat**: `maps-url.ts`, `address-matcher.ts` + unit test, `app/api/reverse-geocode/route.ts`.
4. **Fase 4 — UI Atomic Design, Batch Queue (1–10 Foto), Riwayat Lokal & `/status`**: `atoms/` → `molecules/` → `organisms/` → `templates/`, `queue-reducer.ts`, `local-history.ts`, halaman `/`, `/locations`, `/status`.
5. **Fase 5 — PWA & Audit Akhir**: manifest + icon ringan, audit keamanan & bundle, verifikasi `npm run lint`, `npx tsc --noEmit`, dan `npm run build`.

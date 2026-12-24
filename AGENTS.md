<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# AGENTS.md — Panduan Engineering WizzMaps

Dokumen ini adalah panduan wajib bagi AI coding agent saat mengembangkan **WizzMaps**. Baca bersama `PRD.md` (v2.1 — Lean, tanpa Supabase, Atomic Design) sebelum menulis kode.

---

## 1. Stack & Konvensi Wajib (Sesuai `package.json`)

- **Framework:** Next.js `16.5.3` (App Router, **tanpa folder `src/`**), React `19.3.1`, **TypeScript `^5` (`strict: true`)**.
- **Path Alias:** `@/*` → `./*` (root project).
- **Styling:** Tailwind CSS `3.4.19` via PostCSS dan Autoprefixer. Tema ada di `tailwind.config.mjs` dan gaya global di `app/globals.css`.
- **Auth:** Cookie HTTP-only ter-sign (Web Crypto HMAC-SHA256) + verifikasi password `scrypt` / `crypto.timingSafeEqual` dari environment variable. **Tidak menggunakan Supabase atau database cloud.**
- **State Management:** **`useReducer` + `useState`** bawaan React (di `app/store/`). **Tanpa Redux / Zustand** di v1 agar bundle tetap ringan di HP *low-spec*.
- **Validasi:** **`zod`** pada semua input API Route Handler, form edit manual, dan parsing data dari `localStorage`.
- **Penyimpanan Riwayat:** `localStorage` browser HP (teks/JSON saja, maks 200 entri terbaru, **bukan file foto**).
- **OCR:** OCR.space API dipanggil **hanya dari server** (`app/api/ocr`).
- **Reverse Geocoding:** OpenStreetMap Nominatim dipanggil **hanya dari server** (`app/api/reverse-geocode`).
- **Package Discipline:** **Jangan** menambahkan dependency berat (hindari Framer Motion, GSAP, Lottie, Moment.js, Lodash penuh, Google Maps JS SDK, Leaflet, Supabase SDK, Redux, atau UI kit besar).

### Struktur Folder Atomic Design (Sudah Dibuat)
```text
scripts/                            # Helper generate scrypt salt:hash (hash-password.mjs)
app/
├── (auth)/
│   └── login/                      # page.tsx — halaman login privat
├── (app)/
│   ├── locations/                  # page.tsx — riwayat kunjungan lokal (localStorage)
│   └── status/                     # page.tsx — pemantauan sistem (khusus role 'dev')
├── api/
│   ├── auth/
│   │   ├── login/                  # route.ts — POST login + rate limit
│   │   └── logout/                 # route.ts — POST logout
│   ├── ocr/                        # route.ts — POST OCR.space server-side
│   └── reverse-geocode/            # route.ts — POST Nominatim OSM server-side
├── components/                     # Atomic Design
│   ├── atoms/                      # Elemen terkecil (Button, Input, Badge, Alert, Spinner)
│   ├── molecules/                  # Gabungan atom (PhotoPicker, StatusSelect, DateFilter, CoordinatesBadge)
│   ├── organisms/                  # Blok fitur (BatchQueueList, ExtractionCard, LocationCard, LoginForm, DevStatusPanel)
│   └── templates/                  # Kerangka halaman (AppShell, UploadTemplate, LocationsTemplate, StatusTemplate)
├── lib/                            # Logic domain & server (auth, schemas, maps-url, timemark-parser, address-matcher, image-processor, file-security, rate-limit, app-metrics, local-history)
├── store/                          # Reducer & state hooks ringan (queue-reducer.ts, use-local-history.ts)
├── types/                          # Tipe domain tunggal (survey.ts)
├── utils/                          # Helper murni ringan (format-date.ts, share-whatsapp.ts, clipboard.ts)
├── layout.tsx
├── page.tsx                        # Halaman utama upload & antrean 1–10 foto
└── globals.css
```

> **Catatan Next.js 16.5.3:** Sebelum menulis file proteksi route (`middleware.ts` / `proxy.ts`), baca panduan yang relevan di `node_modules/next/dist/docs/` sesuai blok aturan Next.js di atas.

---

## 2. Prinsip Arsitektur: Atomic Design, DRY & Modular

- **Aturan Ketergantungan Atomic Design**:
  - `atoms/` **tidak boleh** meng-import dari `molecules/`, `organisms/`, `templates/`, atau `store/`.
  - `molecules/` hanya boleh memakai `atoms/` dan `utils/`.
  - `organisms/` merangkai `atoms/` + `molecules/` + `store/` / `lib/`.
  - `templates/` mengatur tata letak halaman dan menerima data/slot dari `page.tsx`.
- **Single Source of Truth**:
  - Skema validasi (`zod`), tipe TypeScript, dan konstanta batas (maks 10 foto, maks 1 MB, maks 200 entri lokal, batas koordinat Indonesia, status enum) disimpan terpusat di `app/lib/schemas.ts` dan `app/types/survey.ts`.
  - Pembuatan & validasi link Google Maps **hanya** lewat `buildGoogleMapsUrls()` dan `isAllowedGoogleMapsUrl()` di `app/lib/maps-url.ts`.
- **Komponen Kecil & Fokus**: Pecah komponen jika melebihi ~180–200 baris atau mencampur logika pemrosesan gambar/API dengan tampilan.
- **Jangan Duplikasi Logic**: Jangan menulis ulang regex koordinat, format tanggal, atau validasi URL di banyak komponen.

---

## 3. UI/UX Ramah HP Low-Spec

1. **Minim Animasi Berat**
   - **Dilarang** memakai `backdrop-blur`, `filter: blur()`, shadow berlapis besar, parallax, atau transisi `transform` kompleks di banyak elemen sekaligus.
   - Gunakan animasi seminimal mungkin: hanya `transition-colors` / `transition-opacity` singkat (≤ 150ms) atau indikator loading CSS sederhana.
   - Hormati `prefers-reduced-motion`.
2. **Mobile-First & Satu Tangan (360px baseline)**
   - Desain utama untuk layar **360px–412px** (Android kelas entry-level).
   - Semua tombol aksi penting (`Upload Foto`, `Navigasi`, `Lihat Pin`, `Simpan`) minimal tinggi **48px** (`min-h-12`).
   - Hindari tabel lebar yang memaksa scroll horizontal; gunakan **card layout** vertikal yang kontras tinggi (mudah dibaca di bawah sinar matahari).
   - Tampilkan **maksimal 1 aksi utama yang paling menonjol** per kartu (tombol `Navigasi`).
3. **Manajemen Memori Gambar (Kritis untuk Batch 10 Foto)**
   - Proses batch **secara berurutan (concurrency = 1)** agar HP RAM 2–3 GB tidak crash.
   - Jangan simpan 10 `base64` gambar resolusi penuh di React state sekaligus.
   - Gunakan `createObjectURL` hanya bila benar-benar perlu dan **wajib** panggil `URL.revokeObjectURL()` saat item selesai/dihapus/unmount.
   - Setelah canvas selesai mengompres gambar menjadi `Blob`, reset ukuran canvas (`canvas.width = 0; canvas.height = 0;`).

---

## 4. State Machine yang Jelas

Setiap item dalam antrean upload **harus** memakai *discriminated union* eksplisit (dikelola via `useReducer` di `app/store/`):

```ts
export type QueueItemStatus =
  | { stage: 'queued' }
  | { stage: 'compressing' }
  | { stage: 'extracting' }
  | { stage: 'matching'; data: ExtractedLocation }
  | { stage: 'ready'; data: ExtractedLocation; match: AddressMatchResult; isDuplicate: boolean }
  | { stage: 'needs_manual'; partial: Partial<ExtractedLocation>; reason: string }
  | { stage: 'saving'; data: ExtractedLocation; match: AddressMatchResult }
  | { stage: 'saved'; id: string; mapsSearchUrl: string; mapsDirUrl: string | null }
  | { stage: 'error'; message: string; retryable: boolean };
```

Aturan UI state:
- Tombol `Simpan` / `Submit` wajib `disabled` saat `saving` atau `compressing` untuk mencegah *double submit*.
- Error harus spesifik & menawarkan aksi berikutnya (mis. `"Koordinat tidak terbaca. Silakan isi manual atau unggah ulang foto lebih jelas."`).
- Jika reverse geocoding gagal/lambat, item **tetap masuk state `ready`** dengan `match.status = 'unchecked'` agar surveyor tidak tertahan.

---

## 5. Checklist Keamanan (Wajib Dipatuhi)

- [ ] **No client secrets**: Pastikan `OCR_SPACE_API_KEY`, `SESSION_SECRET`, dan `*_PASSWORD_HASH` tidak pernah memakai prefix `NEXT_PUBLIC_` dan tidak di-import di file `'use client'`.
- [ ] **Auth Hardening**:
  - Verifikasi password wajib memakai `crypto.scrypt` + `crypto.timingSafeEqual`.
  - Cookie session wajib `HttpOnly`, `SameSite=Lax`, `Secure` (di produksi), ditandatangani HMAC-SHA256.
  - Semua API Route Handler di `app/api/*` (kecuali `app/api/auth/login`) dan halaman `/status` (khusus role `dev`) wajib memverifikasi ulang session di server, jangan hanya mengandalkan layer proteksi route.
- [ ] **Upload Safety**:
  - Validasi ukuran file (`<= 1 MB` di server) dan MIME.
  - Wajib validasi **magic bytes** file buffer (`FF D8 FF` untuk JPEG, `89 50 4E 47` untuk PNG, `RIFF....WEBP` untuk WebP) di `app/lib/file-security.ts`.
  - Jangan menulis file upload ke filesystem atau storage permanen.
- [ ] **XSS & Open Redirect Prevention**:
  - Jangan pernah memakai `dangerouslySetInnerHTML`.
  - Semua URL Google Maps yang dirender di `<a href>` atau disimpan ke `localStorage` wajib lulus `isAllowedGoogleMapsUrl()` (`protocol === 'https:'`, `hostname === 'www.google.com'`, `pathname.startsWith('/maps/')`).
  - Selalu gunakan `rel="noopener noreferrer"` pada link eksternal.
- [ ] **Anti-Abuse & Timeout**:
  - Pasang rate limiter untuk `/api/auth/login` (5 gagal/15 menit per IP), `/api/ocr`, dan `/api/reverse-geocode`.
  - Pasang `AbortController` timeout pada semua `fetch` eksternal (OCR: 12s, Nominatim: 5s).
- [ ] **Security Headers**:
  - Konfigurasikan CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Permissions-Policy` di `next.config.ts`.
- [ ] **Clean Logging**:
  - Jangan pernah mencetak buffer gambar, API key, cookie, token, atau alamat lengkap pengguna ke `console.log` maupun `/status`.

---

## 6. Standar Kualitas & Verifikasi Sebelum Selesai

Setiap selesai mengubah fitur, jalankan dan pastikan lulus tanpa error:
1. `npm run lint`
2. `npx tsc --noEmit`
3. Uji unit untuk `timemark-parser.ts`, `maps-url.ts`, `address-matcher.ts`, dan `file-security.ts` (minimal mencakup: format Timemark normal, format desimal negatif, koordinat di luar Indonesia, data terpotong, URL non-Google yang wajib ditolak, dan file palsu yang header magic bytes-nya bukan gambar).
4. **Jangan jalankan `npm run build` di setiap fase** untuk menghemat waktu & token — `npm run build` cukup dijalankan **sekali di akhir sebelum deploy**.
5. Tidak ada warning hydration React, tidak ada `any` tanpa alasan eksplisit, dan tidak ada kode duplikat antar komponen.

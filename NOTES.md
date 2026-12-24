# Catatan lanjutan WizzMaps

Prioritas saat ini adalah deploy. Rekomendasi berikut menjadi pekerjaan lanjutan setelah deployment dan pengujian awal pada HP pengguna.

## Optimasi HP low-spec dan browser lama

| Prioritas | Rekomendasi | Tujuan |
| --- | --- | --- |
| Tinggi | Deteksi kemampuan browser sebelum penggunaan | Memberi pesan yang jelas bila fitur penting tidak tersedia. |
| Tinggi | Optimasi pembacaan foto beresolusi tinggi | Mengurangi lonjakan RAM saat gambar asli dibuka sebelum diperkecil. |
| Tinggi | Tambahkan fallback untuk fitur JavaScript yang belum tersedia di browser lama | Menangani fitur seperti pembatalan request dan pembuatan ID tanpa error yang membingungkan. |
| Tinggi | Tampilkan riwayat bertahap, misalnya 20 entri per halaman | Mengurangi jumlah komponen yang dirender sekaligus pada HP dengan RAM kecil. |
| Sedang | Pertimbangkan mode hemat memori berdasarkan hasil pengujian perangkat | Membatasi beban pemrosesan foto pada HP yang kesulitan. |
| Sedang | Tampilkan indikator penggunaan penyimpanan lokal | Membantu pengguna memahami kapasitas riwayat. |
| Sedang | Tambahkan ekspor dan impor riwayat yang divalidasi | Menyediakan cadangan saat pindah perangkat atau membersihkan data browser. |

Pertahankan pemrosesan foto berurutan, cleanup URL dan canvas, batas 200 entri, serta penyimpanan riwayat berupa teks/JSON. Hindari dependency berat.

## Hal yang perlu diuji

- Uji langsung pada HP pengguna, termasuk versi Android, Chrome, dan kapasitas RAM yang sebenarnya.
- Uji foto beresolusi tinggi, batch foto, kegagalan koneksi, dan kondisi penyimpanan hampir penuh.
- CSS ditargetkan ke Chrome 101 dengan Tailwind 3.4. Target dukungan bawaan Next.js tetap Chrome 111 ke atas. Uji fungsi login, unggah, dan navigasi di Android 9 dengan Chrome 101.
- Pengujian Chrome desktop dengan viewport kecil belum membuktikan kinerja pada HP low-spec.

## Penyimpanan dan privasi

- Riwayat lokal berisi alamat, koordinat, link Maps, status, dan catatan. Foto tidak disimpan permanen oleh aplikasi.
- Foto hasil kompresi dikirim ke OCR.space untuk diproses. Koordinat dikirim ke Nominatim untuk reverse geocoding.
- Riwayat dapat hilang ketika data situs dihapus dan tidak otomatis berpindah ke HP atau browser lain.
- Logout tidak menghapus riwayat. Riwayat belum dienkripsi oleh aplikasi dan belum dipisahkan per akun pada browser yang sama.
- Simulasi 200 entri contoh menghasilkan sekitar 153 KB dalam UTF-8 atau 307 KB dalam UTF-16. Ini merupakan perkiraan data contoh, bukan batas ukuran seluruh riwayat maupun ukuran total cache browser.

## Catatan deployment

- Tinjau rate limiter dan pembatas request Nominatim sebelum penggunaan operasional. State in-memory tidak dibagikan antar-instance hosting.
- Sesuaikan pilihan paket hosting dengan penggunaan kantor. Vercel Hobby ditujukan untuk penggunaan pribadi/nonkomersial, sehingga target gratis selamanya dalam PRD perlu ditinjau bila memilih Vercel untuk operasional.

Catatan ini tidak mengubah implementasi aplikasi atau menambahkan syarat untuk deployment uji coba.

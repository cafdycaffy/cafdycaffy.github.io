# NOCTURNE — 3D Corridor (Static HTML)

Versi ini memakai `zoom-animate-v2.html` sebagai dasar visual/animasi 3D. Data karakter dibaca dari `karakter/manifest.json` dan setiap `karakter/<id>/data.json`. Tidak memakai PHP, Node, build, atau database.

## Jalankan lokal
1. Ekstrak ZIP.
2. Jalankan `run-local.bat`.
3. Buka `http://localhost:8000`. Jangan buka `index.html` dengan `file://`, karena browser memblokir `fetch()` untuk membaca JSON lokal.

## Upload GitHub Pages
Upload seluruh isi folder ini ke root repository (pastikan `index.html` sejajar dengan folder `karakter/` dan `music/`). Aktifkan Pages dari Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

## Menambah karakter
1. Buat folder `karakter/<id-karakter>/`.
2. Isi `data.json` mengikuti contoh folder `akari`, `mika`, atau `rei`.
3. Tambahkan ID folder ke array `characters` dalam `karakter/manifest.json`.
4. Masukkan thumbnail dan foto ke folder `image/`, video ke `video/`. Gunakan path relatif seperti `./karakter/akari/image/thumbnail.jpg`.

## Musik
Atur `music-data.json`, lalu letakkan file audio pada path yang ditulis di `src`. Tombol musik menyimpan pilihan aktif/nonaktif. Browser dapat memblokir autoplay setelah refresh; jika diblokir, pengguna perlu menekan tombol musik sekali lagi.

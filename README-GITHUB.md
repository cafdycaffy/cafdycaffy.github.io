# NOCTURNE — Character Archive

Website statis untuk GitHub Pages. Tidak memakai PHP, database, Node.js, atau proses build.

## Upload ke GitHub Pages
1. Ekstrak ZIP ini.
2. Upload seluruh isi folder (index.html, karakter/, music/, music-data.json) ke root repository.
3. Pastikan `karakter/manifest.json` ikut di-upload.
4. Aktifkan GitHub Pages dari Settings → Pages → Deploy from a branch → main → /(root).

## Menambah karakter
1. Buat folder baru di `karakter/`, misalnya `karakter/nama-karakter/`.
2. Buat `data.json` mengikuti contoh folder Akari/Rei/Mika.
3. Simpan gambar di `image/`, video di `video/`.
4. Tambahkan ID folder ke array `characters` pada `karakter/manifest.json`.
5. Path gambar/video di data.json harus relatif dari root website, misalnya `./karakter/nama-karakter/image/thumbnail.jpg`.

## Data foto dan video
`photos` berisi objek `{ "title": "Judul", "src": "./karakter/id/image/foto.jpg" }`. Ukuran foto otomatis mengikuti rasio asli gambar (tidak dipaksa kotak).
`videos` berisi `{ "title": "Trailer", "description": "...", "url": "./karakter/id/video/trailer.mp4" }`.

## Musik
Masukkan file audio ke folder `music/`, lalu atur `music-data.json`. Tombol musik menyimpan pilihan pengguna. Autoplay dapat diblokir browser sampai pengguna pernah menekan tombol play.

## Tes lokal
Jalankan `run-local.bat` atau gunakan Live Server. Jangan membuka `index.html` langsung dengan alamat `file://` karena browser memblokir fetch JSON.

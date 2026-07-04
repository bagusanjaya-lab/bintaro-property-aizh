# Bintaro Property by Aizh — Website

## Backend (database, admin, lead, notifikasi)
Situs kini punya backend opsional berbasis **Supabase**. Selama `config.js` belum diisi, website tetap jalan memakai data lokal. Untuk mengaktifkan database + panel admin + notifikasi lead, ikuti **`BACKEND-SETUP.md`**.


Website lead generator untuk Aizh, agen properti afiliasi Century 21 Prima Arcade 2, fokus area Bintaro / Graha Raya / BSD.

## Struktur File

```
index.html          → Halaman Beranda
listing.html         → Halaman semua listing + filter
detail.html          → Halaman detail per properti (otomatis, ?id=...)
tentang.html         → Halaman Tentang Aizh
kontak.html          → Halaman Kontak
css/style.css        → Semua styling/desain
js/main.js           → Logika render listing & filter
listings/listings.json → SUMBER DATA SEMUA PROPERTI
images/              → Folder foto (rumah, profil Aizh)
```

## Cara Menambah / Mengubah Listing (PALING PENTING)

Anda **tidak perlu sentuh HTML sama sekali**. Cukup edit file:

```
listings/listings-data.js
```

(File `listings/listings.json` masih disertakan sebagai cadangan, tapi yang dipakai situs adalah `listings-data.js` — ini membuat situs tetap jalan walau dibuka langsung tanpa server.)

Setiap properti adalah satu blok `{ ... }`. Contoh menambah listing baru, copy blok ini lalu isi datanya:

```json
{
  "id": "nama-unik-tanpa-spasi",
  "title": "Judul Rumah",
  "status": "dijual",        // atau "disewa"
  "area": "Nama Area/Cluster",
  "sektor": "Bintaro",        // pilih: "Bintaro" / "Graha Raya" / "BSD & Sekitar"
  "price": 3000000000,        // angka asli, tanpa titik/koma
  "priceLabel": "Rp 3 M",     // teks yang ditampilkan
  "landSize": 120,
  "buildingSize": 200,
  "bedrooms": 4,
  "bathrooms": 3,
  "carport": 2,
  "tag": "New",                // atau null jika tidak ada label
  "cover": "namafoto.jpg",     // nama file foto utama di folder images/
  "images": ["namafoto.jpg"],
  "description": "Deskripsi singkat properti.",
  "facilities": ["Fasilitas 1", "Fasilitas 2"],
  "mapsQuery": "nama lokasi untuk Google Maps"
}
```

**Penting:** setiap blok dipisah koma `,` kecuali blok terakhir.

## Cara Mengganti Foto

1. Simpan foto rumah/profil ke folder `images/`
2. Gunakan nama file yang sama persis dengan yang ditulis di `listings.json` (field `cover` dan `images`)
3. Format JPG/PNG, disarankan ukuran landscape (4:3) untuk foto rumah, potret (3:4) untuk foto Aizh

Ganti juga:
- `images/hero-agent.jpg` → foto hero di Beranda
- `images/aizh-profile.jpg` → foto profil di halaman Tentang & sidebar detail

## Mengganti Nomor WhatsApp

Cari dan ganti angka `6285241634545` di file:
- `js/main.js` (variabel `WA_NUMBER`)
- Semua file `.html` (link `wa.me/...`)

## Cara Melihat Website di Komputer (Sebelum Online)

1. Extract folder ini
2. Buka folder di terminal, jalankan: `python3 -m http.server 8080`
3. Buka browser ke `http://localhost:8080`

Karena data listing kini tersimpan di file JS (`listings-data.js`), website **bisa langsung dibuka dengan double-click `index.html`** tanpa server. Menjalankan server lokal tetap disarankan agar persis seperti saat online.

## Cara Deploy ke Domain bintaropropertyaizh.id

Cara termudah — gunakan **Netlify** (gratis):
1. Daftar di netlify.com
2. Drag & drop folder ini ke dashboard Netlify
3. Setelah online, masuk ke Domain Settings → tambahkan domain custom `bintaropropertyaizh.id`
4. Update DNS domain Anda (biasanya di provider tempat beli domain) sesuai instruksi Netlify

Alternatif lain: Vercel, atau hosting cPanel biasa (upload semua file via File Manager/FTP ke folder `public_html`).

## Catatan Desain

- Warna: teal cerah (#0FA8A8), teal gelap (#0D7373), kuning mustard (#F4C430), coral (#FF5C5C) — palet berani terinspirasi dari brand Dekoruma
- Font: Fraunces (judul/serif) + Plus Jakarta Sans (teks/UI)
- Semua halaman sudah responsif untuk mobile

## Fitur

- **Kalkulator KPR** di Beranda — pengunjung bisa hitung perkiraan cicilan (harga, DP, tenor, bunga). Tombol "Cari Rumah Sesuai Budget" mengarahkan ke listing terfilter. Rumus: anuitas suku bunga tetap. Untuk mengubah default, edit nilai di `index.html` (bagian section `kpr`).
- **Kartu listing gaya Instagram** — harga tampil sebagai tag di foto + baris kontak agen.
- **Portofolio agen** di Beranda — angka rekam jejak (50+, 5 thn, dst) masih placeholder, ganti dengan angka riil Aizh di `index.html` (section `portfolio`).
- **Meta tag share (Open Graph)** sudah dipasang — saat link dibagikan di WhatsApp/IG akan muncul preview judul + deskripsi + foto. Foto preview memakai `images/hero-agent.jpg`; ganti dengan foto asli agar preview menarik. URL di meta tag memakai `https://bintaropropertyaizh.id/` — sesuaikan bila domain berbeda.
- **Favicon** ada di `favicon.svg`.

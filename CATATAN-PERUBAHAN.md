# CATATAN PERUBAHAN — Paket Optimasi (Juli 2026)

Semua perubahan sudah diterapkan langsung ke file. Situs tetap memakai URL `.html`
(sesuai struktur asli) — TIDAK perlu setup redirect/clean-URL apa pun.

## File yang berubah
- index.html
- listing.html
- tentang.html
- kontak.html
- detail.html (minor)
- css/style.css (blok tambahan di bagian paling bawah)
- sitemap.xml  (versi baru: URL .html + lastmod + changefreq)
- robots.txt   (versi baru: aman untuk struktur .html)

## File yang TIDAK diubah
- js/main.js, js/supabase-client.js, config.js, admin/, supabase/, listings/, images/
  → Tidak ada perubahan logika backend/Supabase sama sekali.

## Rincian per halaman

### index.html
1. Title & meta description baru (keyword-first) + og:title/og:description + og:locale.
2. Canonical tag → https://bintaropropertyaizh.id/
3. Schema JSON-LD RealEstateAgent (lengkap) di <head>.
4. H1 baru: "Jual, Beli & Sewa Rumah di Bintaro — ditangani dengan tepat."
5. Subheadline baru berfokus USP "harga wajar pasar berbasis data".
6. CTA hero ditukar: WhatsApp jadi tombol primer, listing jadi outline.
7. Microcopy respons "Dibalas ±1 jam" + trust bar (5+ tahun · 50+ transaksi · ±1 jam).
8. H2 berkeyword: layanan, jelajah, KPR, testimoni.
9. Anchor id ditambah: #simulasi-kpr dan #portofolio (untuk internal link).
10. CTA baru setelah testimoni ("Chat Aizh Sekarang — Gratis").
11. Internal link/CTA di akhir tiap deskripsi portofolio.
12. Section FAQ mini (3 pertanyaan, accordion <details>) sebelum CTA band,
    dengan link ke listing, simulasi KPR, dan FAQ lengkap.
13. Nav CTA "Konsultasi Gratis" kini langsung ke wa.me (prefilled).
14. Fallback href tombol WA mengambang & tombol KPR diisi (sebelumnya "#";
    JavaScript tetap meng-override seperti biasa — ini hanya jaring pengaman
    jika JS gagal dimuat).

### listing.html
1. Title, meta description, og baru (keyword lokasi).
2. Canonical tag.
3. Schema RealEstateAgent + BreadcrumbList.
4. Breadcrumb visual (Beranda › Listing Properti).
5. H1 baru: "Rumah Dijual & Disewa di Bintaro, Graha Raya & BSD".
6. Nav CTA → wa.me; fallback float-wa.

### tentang.html
1. Title & meta description baru.
2. Canonical tag; Schema RealEstateAgent + BreadcrumbList; breadcrumb visual.
3. H1 baru: "Tentang Aizh — Agen Properti Bintaro & Sekitarnya".
4. Section penghubung baru sebelum footer: link ke listing, portofolio, FAQ + CTA WA
   (menghilangkan "halaman buntu").
5. Nav CTA → wa.me; fallback float-wa.

### kontak.html
1. Title & meta description baru.
2. Canonical tag; Schema RealEstateAgent + BreadcrumbList + FAQPage (10 Q&A,
   teks diambil PERSIS dari FAQ yang tampil di halaman — sudah lolos syarat
   kecocokan konten Google).
3. Breadcrumb visual; anchor id="faq" pada section FAQ.
4. Internal link di 2 jawaban FAQ (ke listing.html dan simulasi KPR beranda).
5. Form: autocomplete="name", autocomplete="tel" + inputmode="tel".
6. Tombol submit: "Kirim & Lanjut Chat di WhatsApp" (HTML + string di JS inline).
7. Nav CTA → wa.me; fallback float-wa.

### detail.html
- Nav CTA → wa.me; fallback float-wa. (Tidak masuk sitemap karena berbasis parameter.)

### css/style.css
- Blok baru di akhir file: .hero-microcopy, .hero-trustbar, .testi-cta,
  .breadcrumb, .faq-more + penyesuaian mobile. Tidak ada aturan lama yang diubah.

### sitemap.xml & robots.txt
- Sitemap: URL .html (sesuai situs live) + lastmod + changefreq.
- Robots: Allow all, Disallow /admin/, batasi crawl kombinasi parameter filter
  listing.html?*&* . TIDAK ada blokir *.html (aman).

## Setelah upload (checklist)
1. Upload semua file (timpa yang lama). Deploy seperti biasa.
2. Google Search Console → Sitemaps → submit sitemap.xml.
3. Uji rich result: https://search.google.com/test/rich-results
   (harus terdeteksi: RealEstateAgent/LocalBusiness, FAQ, Breadcrumbs).
4. Tes di HP: tombol WA mengambang, form kontak, simulasi KPR → "Cari Rumah
   Sesuai Budget" harus membuka listing dengan filter harga.
5. Rekomendasi lanjutan (belum di paket ini): Google Business Profile + kumpulkan
   ulasan, artikel SEO, ganti gambar ke WebP.

# Panduan Setup Backend (Supabase)

Backend ini menambahkan: database listing, penyimpanan lead, login admin, upload foto, dan notifikasi otomatis saat ada lead baru. Ikuti urutan ini.

---

## Ringkasan arsitektur
- **Database (Postgres)** → tabel `listings` & `leads`
- **Auth** → login admin (Aizh)
- **Storage** → foto properti (bucket `listing-photos`)
- **Edge Function `notify-lead`** → kirim email + WhatsApp saat lead baru
- **Frontend** membaca listing dari database; jika backend belum diisi, otomatis pakai data lokal (`listings-data.js`) sebagai cadangan.

---

## TAHAP 1 — Buat project Supabase
1. Buka https://supabase.com → **Sign up** (gratis) → **New project**.
2. Beri nama (mis. `bintaro-property`), set **Database Password** (simpan baik-baik), pilih region **Southeast Asia (Singapore)**.
3. Tunggu project selesai dibuat (~2 menit).

## TAHAP 2 — Jalankan skema database
1. Di dashboard: **SQL Editor** → **New query**.
2. Buka file `supabase/schema.sql`, salin **seluruh isinya**, tempel, klik **Run**.
3. Pastil muncul "Success". Cek **Table Editor** → harus ada tabel `listings` (terisi 6 baris) dan `leads`.

## TAHAP 3 — Buat Storage untuk foto
1. **Storage** → **New bucket** → nama persis: `listing-photos` → centang **Public bucket** → **Save**.
2. **SQL Editor** → **New query** → tempel isi `supabase/storage.sql` → **Run**.

## TAHAP 4 — Hubungkan website ke Supabase
1. Dashboard: **Project Settings** → **Data API** (atau **API**). Salin:
   - **Project URL**
   - **anon public** key
2. Buka file `config.js`, ganti dua nilai placeholder:
   ```js
   window.SUPABASE_CFG = {
     url: "https://xxxx.supabase.co",   // Project URL Anda
     anonKey: "eyJhbGciOi..."           // anon public key Anda
   };
   ```
3. Selesai. Sekarang website membaca listing dari database. (Kunci `anon` aman di sisi web karena dilindungi RLS — **jangan** pakai kunci `service_role` di sini.)

## TAHAP 5 — Buat akun admin untuk Aizh
1. Dashboard: **Authentication** → **Users** → **Add user** → **Create new user**.
2. Isi email & password untuk Aizh → centang **Auto Confirm User** → **Create**.
3. Buka `admin/index.html` (atau `namadomain.id/admin/`) → login dengan email & password tadi.
4. Di panel admin, Aizh bisa: tambah/edit/hapus listing, upload foto, lihat & kelola lead.

> Catatan foto: foto yang diupload lewat admin tersimpan di Storage dan otomatis tampil di website. Foto contoh lama (house-01.jpg dst) masih dipakai sampai diganti via admin.

## TAHAP 6 — Notifikasi otomatis lead (email + WhatsApp)
Lead selalu tersimpan di database walau langkah ini dilewati. Untuk notifikasi otomatis:

### Pasang Edge Function
1. Install Supabase CLI: https://supabase.com/docs/guides/cli (atau `npm i -g supabase`).
2. Di terminal, di folder project:
   ```
   supabase login
   supabase link --project-ref <ref-project-anda>
   supabase functions deploy notify-lead --no-verify-jwt
   ```

### Isi secret (kredensial pengirim)
Di **Edge Functions → notify-lead → Secrets** (atau via CLI `supabase secrets set`):

**Email (lewat Resend — gratis):**
- Daftar di https://resend.com, verifikasi domain/email, buat API key.
- `RESEND_API_KEY` = api key Resend
- `RESEND_FROM` = `Aizh <lead@domainanda.id>` (pengirim terverifikasi)
- `NOTIFY_EMAIL` = email tujuan Aizh

**WhatsApp (lewat Fonnte — gateway WA Indonesia, murah):**
- Daftar di https://fonnte.com, hubungkan nomor WA, salin token.
- `FONNTE_TOKEN` = token Fonnte
- `NOTIFY_WA` = nomor WA tujuan, format `62xxxxxxxxxx`

> Cukup isi salah satu (email saja / WA saja) atau keduanya.

### Sambungkan webhook ke function
1. Dashboard: **Database** → **Webhooks** → **Create a new hook**.
2. Name: `lead-notify`; Table: `leads`; Events: **Insert**.
3. Type: **Supabase Edge Functions** → pilih `notify-lead`. **Create**.

Sekarang setiap lead baru → email & WhatsApp otomatis terkirim ke Aizh.

---

## TAHAP 7 — Online (deploy)
1. Upload seluruh folder ini ke hosting (Netlify/Vercel: cukup drag-and-drop; atau cPanel ke `public_html`).
2. Sambungkan domain `bintaropropertyaizh.id`.
3. Pastikan `config.js` sudah terisi sebelum deploy.

## Keamanan singkat
- Kunci `anon` boleh publik; **`service_role` jangan pernah** ditaruh di frontend/admin.
- RLS sudah membatasi: publik hanya bisa baca listing & kirim lead; ubah/hapus hanya untuk admin yang login.
- Ganti password admin secara berkala lewat dashboard.

## Kalau ada kendala
- Listing tidak muncul → cek `config.js` benar; cek tabel `listings` ada isinya; buka Console browser (F12) untuk pesan error.
- Upload foto gagal → pastikan bucket `listing-photos` Public dan `storage.sql` sudah dijalankan.
- Lead tidak tersimpan → pastikan `storage.sql`/`schema.sql` sudah jalan dan RLS `leads_public_insert` ada.

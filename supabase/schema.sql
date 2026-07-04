-- ============================================================
-- BINTARO PROPERTY BY AIZH — Skema Database (Supabase / Postgres)
-- Jalankan seluruh file ini di: Supabase Dashboard > SQL Editor > New query > Run
-- Aman dijalankan ulang (idempotent) karena memakai IF NOT EXISTS / DROP POLICY IF EXISTS.
-- ============================================================

-- ---------- 1. TABEL LISTINGS ----------
create table if not exists public.listings (
  id            text primary key,                 -- contoh: "mahagoni-park-dijual"
  title         text not null,
  status        text not null default 'dijual' check (status in ('dijual','disewa')),
  area          text not null default '',
  sektor        text not null default '',
  price         bigint not null default 0,        -- angka asli (mis. 2650000000)
  price_label   text default '',                  -- teks tampil (mis. "Rp 2,65 M")
  land_size     integer default 0,                -- LT
  building_size integer default 0,                -- LB
  bedrooms      integer default 0,                -- KT
  bathrooms     integer default 0,                -- KM
  carport       integer default 0,
  tag           text,                             -- mis. "New" / null
  cover         text,                             -- URL/nama file foto utama
  images        jsonb not null default '[]'::jsonb,
  description   text default '',
  facilities    jsonb not null default '[]'::jsonb,
  maps_query    text default '',
  is_published  boolean not null default true,    -- tampil di website atau tidak
  sort_order    integer not null default 0,       -- urutan tampil (kecil = atas)
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists listings_status_idx    on public.listings (status);
create index if not exists listings_sektor_idx     on public.listings (sektor);
create index if not exists listings_published_idx  on public.listings (is_published);

-- ---------- 2. TABEL LEADS (calon klien dari form) ----------
create table if not exists public.leads (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  phone         text not null,
  intent        text,                             -- Beli / Jual / Sewa / Konsultasi
  message       text,
  listing_id    text references public.listings(id) on delete set null,
  listing_title text,
  source        text default 'website',           -- website / detail / kontak
  status        text not null default 'baru' check (status in ('baru','dihubungi','closing','batal')),
  created_at    timestamptz not null default now()
);

create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists leads_status_idx  on public.leads (status);

-- Batas panjang data (pertahanan dasar terhadap data sampah / spam)
do $$ begin
  alter table public.leads add constraint leads_name_len    check (char_length(name)    between 1 and 120);
  alter table public.leads add constraint leads_phone_len   check (char_length(phone)   between 3 and 30);
  alter table public.leads add constraint leads_message_len check (message is null or char_length(message) <= 1500);
exception when duplicate_object then null; end $$;

-- ---------- 3. TRIGGER updated_at OTOMATIS ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

drop trigger if exists trg_listings_updated_at on public.listings;
create trigger trg_listings_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

-- ---------- 4. HAK AKSES (GRANT) ----------
-- Penting: sejak 2026 tabel baru butuh GRANT eksplisit agar bisa diakses lewat API (PostgREST/supabase-js).
grant usage on schema public to anon, authenticated;

-- listings: publik boleh baca; admin (login) boleh kelola penuh.
grant select on public.listings to anon, authenticated;
grant insert, update, delete on public.listings to authenticated;

-- leads: publik boleh kirim (insert) saja; admin boleh baca & kelola.
grant insert on public.leads to anon, authenticated;
grant select, update, delete on public.leads to authenticated;

-- ---------- 5. ROW LEVEL SECURITY (RLS) ----------
alter table public.listings enable row level security;
alter table public.leads    enable row level security;

-- listings
drop policy if exists "listings_public_read" on public.listings;
create policy "listings_public_read"
  on public.listings for select
  to anon, authenticated
  using (is_published = true or auth.role() = 'authenticated');

drop policy if exists "listings_admin_write" on public.listings;
create policy "listings_admin_write"
  on public.listings for all
  to authenticated
  using (true) with check (true);

-- leads
drop policy if exists "leads_public_insert" on public.leads;
create policy "leads_public_insert"
  on public.leads for insert
  to anon, authenticated
  with check (true);

drop policy if exists "leads_admin_read" on public.leads;
create policy "leads_admin_read"
  on public.leads for select
  to authenticated
  using (true);

drop policy if exists "leads_admin_update" on public.leads;
create policy "leads_admin_update"
  on public.leads for update
  to authenticated
  using (true) with check (true);

drop policy if exists "leads_admin_delete" on public.leads;
create policy "leads_admin_delete"
  on public.leads for delete
  to authenticated
  using (true);

-- ---------- 6. SEED: 6 LISTING AWAL (dari data website saat ini) ----------
insert into public.listings
  (id, title, status, area, sektor, price, price_label, land_size, building_size,
   bedrooms, bathrooms, carport, tag, cover, images, description, facilities, maps_query, sort_order)
values
  ('mahagoni-park-dijual','Rumah Baru Mahagoni Park','dijual','Mahagoni Park','BSD & Sekitar',
   2650000000,'Rp 2,65 M',96,120,3,2,1,'New','house-01.jpg',
   '["house-01.jpg"]'::jsonb,
   'Rumah baru siap huni di Mahagoni Park, desain modern minimalis dua lantai. Lingkungan cluster rapi dengan akses mudah ke tol BSD.',
   '["Cluster dengan satpam 24 jam","Akses 10 menit ke Tol BSD","Dekat sekolah & minimarket","Bangunan baru, belum pernah dihuni"]'::jsonb,
   'Mahagoni Park BSD',1),

  ('bintaro-sektor-9-dijual','Rumah Mewah Bintaro','dijual','Bintaro','Bintaro',
   6500000000,'Rp 6,5 M',204,240,5,4,2,null,'house-02.jpg',
   '["house-02.jpg"]'::jsonb,
   'Hunian premium dua lantai dengan desain elegan di kawasan elit Bintaro. Taman luas di depan dan belakang.',
   '["Taman depan & belakang","Lingkungan elit & aman","Carport 2 mobil","Dekat Bintaro Xchange"]'::jsonb,
   'Bintaro',2),

  ('graha-raya-dijual','Rumah Nyaman Graha Raya','dijual','Graha Raya','Graha Raya',
   1850000000,'Rp 1,85 M',95,64,2,1,1,null,'house-03.jpg',
   '["house-03.jpg"]'::jsonb,
   'Pilihan hunian terjangkau di Graha Raya dengan akses mudah ke berbagai fasilitas umum. Cocok untuk keluarga kecil.',
   '["Harga terjangkau","Dekat fasilitas umum","Lingkungan keluarga","Siap huni"]'::jsonb,
   'Graha Raya Tangerang',3),

  ('bintaro-sektor-7-disewa','Rumah Disewa Bintaro','disewa','Bintaro','Bintaro',
   85000000,'Rp 85 Jt/th',120,90,3,2,1,null,'house-04.jpg',
   '["house-04.jpg"]'::jsonb,
   'Rumah siap huni untuk disewa di Bintaro, lokasi strategis dekat sekolah dan akses tol.',
   '["Furnished sebagian","Dekat sekolah & tol","Lingkungan aman","Minimal sewa 1 tahun"]'::jsonb,
   'Bintaro',4),

  ('graha-raya-disewa','Rumah Disewa Graha Raya','disewa','Graha Raya','Graha Raya',
   55000000,'Rp 55 Jt/th',90,70,2,1,1,null,'house-05.jpg',
   '["house-05.jpg"]'::jsonb,
   'Hunian compact untuk disewa di Graha Raya, cocok untuk pasangan muda atau profesional.',
   '["Cocok pasangan muda","Dekat fasilitas umum","Carport 1 mobil","Minimal sewa 1 tahun"]'::jsonb,
   'Graha Raya Tangerang',5),

  ('bsd-disewa','Rumah Disewa Cluster BSD','disewa','BSD','BSD & Sekitar',
   70000000,'Rp 70 Jt/th',100,85,3,2,1,null,'house-06.jpg',
   '["house-06.jpg"]'::jsonb,
   'Rumah dalam cluster ber-satpam di BSD, siap huni untuk disewa. Dekat AEON dan area komersial BSD.',
   '["Cluster satpam 24 jam","Dekat AEON BSD","Carport 1 mobil","Minimal sewa 1 tahun"]'::jsonb,
   'BSD City',6)
on conflict (id) do nothing;

-- ============================================================
-- Selesai. Lanjut: buat Storage bucket "listing-photos" (lihat BACKEND-SETUP.md).
-- ============================================================

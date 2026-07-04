-- ============================================================
-- STORAGE — kebijakan akses untuk bucket foto listing
-- Jalankan SETELAH membuat bucket "listing-photos" (Public) di
-- Dashboard > Storage > New bucket.
-- ============================================================

-- Publik boleh MELIHAT foto (read).
drop policy if exists "listing_photos_public_read" on storage.objects;
create policy "listing_photos_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'listing-photos');

-- Admin (login) boleh upload / ganti / hapus foto.
drop policy if exists "listing_photos_admin_insert" on storage.objects;
create policy "listing_photos_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'listing-photos');

drop policy if exists "listing_photos_admin_update" on storage.objects;
create policy "listing_photos_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'listing-photos');

drop policy if exists "listing_photos_admin_delete" on storage.objects;
create policy "listing_photos_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'listing-photos');

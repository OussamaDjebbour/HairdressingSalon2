-- Thumbnails of owner uploads. When the owner picks a service photo, the browser now uploads the
-- photo and a small copy for La carte: `<salon>/uploads/<uuid>.jpg` and
-- `<salon>/uploads/thumbs/<uuid>.jpg` (src/data/photoUrl.ts thumbPath). The insert policy takes the
-- thumbs/ folder too; reads and deletes already cover everything under `<salon>/uploads/`.
-- admin_set_service_photo is unchanged: a service still points at the photo, never at a thumbnail
-- (its pattern has no sub-folder), and the browser deletes the thumbnail along with the photo.

drop policy "owner uploads salon photos" on storage.objects;

create policy "owner uploads salon photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'salon-photos' and (select private.my_role()) = 'owner'
              and name ~ ('^' || (select private.my_salon()) || '/uploads/(thumbs/)?[0-9a-f-]{36}\.(jpg|webp)$'));

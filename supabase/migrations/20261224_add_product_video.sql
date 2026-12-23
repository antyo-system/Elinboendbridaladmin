alter table public.products
  add column if not exists video_url text;

insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 20971520)
on conflict (id) do update
set public = true, file_size_limit = excluded.file_size_limit;

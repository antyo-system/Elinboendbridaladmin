alter table public.products
  add column if not exists show_silhouette boolean not null default true;

alter table public.products
  add column if not exists show_occasion boolean not null default true;

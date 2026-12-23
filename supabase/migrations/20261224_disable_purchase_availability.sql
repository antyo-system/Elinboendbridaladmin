alter table public.products
  alter column is_purchase_available set default false;

update public.products
set is_purchase_available = false
where is_purchase_available is distinct from false;

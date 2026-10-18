create table public.products (
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(trim(name)) between 1 and 120),
 description text not null check(length(trim(description)) between 1 and 2000),
 price_cents integer not null check(price_cents between 1 and 999999999),
 photo_path text check(photo_path is null or photo_path ~ '^[a-f0-9-]+/[a-f0-9-]+\.(jpg|png|webp)$'),
 created_at timestamptz not null default now()
);
alter table public.products enable row level security;
create policy "public catalog" on public.products for select using (true);
create policy "admin insert products" on public.products for insert to authenticated with check(public.is_admin());
create policy "admin update products" on public.products for update to authenticated using(public.is_admin()) with check(public.is_admin());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('product-photos','product-photos',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy "public product photos" on storage.objects for select using(bucket_id = 'product-photos');
create policy "admin insert product photos" on storage.objects for insert to authenticated with check(bucket_id = 'product-photos' and public.is_admin());
create policy "admin delete product photos" on storage.objects for delete to authenticated using(bucket_id = 'product-photos' and public.is_admin());

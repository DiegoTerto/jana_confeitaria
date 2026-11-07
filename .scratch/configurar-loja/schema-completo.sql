-- Configuração inicial da Jana. Executar apenas em um projeto novo e vazio.
-- Não repetir sobre um banco já configurado. Nenhum pedido é inserido.
begin;

-- 20261003010000_operation.sql
-- Administradoras provisionadas por operação segura (sem cadastro público).
create table public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admin_users enable row level security;
create policy "read own admin membership" on public.admin_users for select to authenticated using (user_id = auth.uid());
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists(select 1 from public.admin_users where user_id = auth.uid()) $$;
create table public.settings (id boolean primary key default true check(id), delivery_fee_cents integer not null default 1500 check(delivery_fee_cents >= 0), minimum_notice_days integer not null default 2 check(minimum_notice_days = 2), timezone text not null default 'America/Sao_Paulo' check(timezone = 'America/Sao_Paulo'));
insert into public.settings(id) values (true);
create table public.opening_hours (weekday integer primary key check(weekday between 0 and 6), is_open boolean not null, opens_at time not null default '08:00', closes_at time not null default '18:00', check(opens_at < closes_at));
insert into public.opening_hours(weekday,is_open) select day, day <> 1 from generate_series(0,6) day;
alter table public.settings enable row level security;
alter table public.opening_hours enable row level security;
create policy "public operation settings" on public.settings for select using (true);
create policy "admin update settings" on public.settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public opening hours" on public.opening_hours for select using (true);
create policy "admin update opening hours" on public.opening_hours for update to authenticated using (public.is_admin()) with check (public.is_admin());
-- A single transaction prevents partially saved weekly schedules.
create function public.save_operation(p_fee integer, p_hours jsonb) returns void language plpgsql security invoker set search_path = '' as $$
begin
 if not public.is_admin() then raise exception 'Acesso negado'; end if;
 if p_fee < 0 or jsonb_array_length(p_hours) <> 7 then raise exception 'Configuração inválida'; end if;
 if (select count(distinct (item->>'weekday')::integer) from jsonb_array_elements(p_hours) item where (item->>'weekday')::integer between 0 and 6) <> 7 then raise exception 'Agenda inválida'; end if;
 update public.settings set delivery_fee_cents = p_fee where id = true;
 update public.opening_hours h set is_open = (item->>'is_open')::boolean, opens_at = (item->>'opens_at')::time, closes_at = (item->>'closes_at')::time from jsonb_array_elements(p_hours) item where h.weekday = (item->>'weekday')::integer;
end $$;
revoke all on function public.save_operation(integer,jsonb) from public, anon;
grant execute on function public.save_operation(integer,jsonb) to authenticated;


-- 20261003020000_catalog.sql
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


-- 20261003030000_orders.sql
create table public.orders (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 customer_phone text not null,
 request_id uuid not null,
 status text not null default 'analysis' check(status in ('analysis','awaiting_payment','paid','refused')),
 fulfillment text not null check(fulfillment in ('pickup','delivery')),
 address text,
 desired_date date not null,
 subtotal_cents integer not null check(subtotal_cents > 0),
 delivery_fee_cents integer not null check(delivery_fee_cents >= 0),
 estimated_total_cents integer not null check(estimated_total_cents > 0),
 final_total_cents integer check(final_total_cents > 0),
 created_at timestamptz not null default now(),
 unique(user_id,request_id),
 check(estimated_total_cents::bigint = subtotal_cents::bigint + delivery_fee_cents::bigint),
 check(fulfillment <> 'delivery' or (address is not null and length(trim(address)) between 1 and 1000)),
 check(fulfillment <> 'pickup' or address is null)
);
create table public.order_items (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 product_id uuid references public.products(id) on delete set null,
 product_name text not null,
 unit_price_cents integer not null check(unit_price_cents > 0),
 quantity integer not null check(quantity between 1 and 999)
);
create index orders_owner_created on public.orders(user_id,created_at desc);
create index order_items_order on public.order_items(order_id);
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
create policy "owner or admin read orders" on public.orders for select to authenticated using(user_id = auth.uid() or public.is_admin());
create policy "owner or admin read order items" on public.order_items for select to authenticated using(exists(select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
-- Internal snapshot boundary: caller RPCs authorize before invoking it.
create function public.snapshot_order_items(p_items jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
 v_item jsonb; v_product public.products%rowtype; v_quantity integer;
 v_snapshot jsonb := '[]'::jsonb;
begin
 if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 100 then raise exception 'Selecione produtos'; end if;
 if (select count(distinct (item->>'product_id')::uuid) from jsonb_array_elements(p_items) item) <> jsonb_array_length(p_items) then raise exception 'Produtos duplicados'; end if;
 for v_item in select item from jsonb_array_elements(p_items) item order by (item->>'product_id')::uuid loop
  if not coalesce(v_item->>'quantity','') ~ '^[0-9]{1,3}$' then raise exception 'Quantidade inválida'; end if;
  v_quantity := (v_item->>'quantity')::integer;
  if v_quantity not between 1 and 999 then raise exception 'Quantidade inválida'; end if;
  select * into v_product from public.products where id = (v_item->>'product_id')::uuid for share;
  if not found then raise exception 'Produto indisponível'; end if;
  v_snapshot := v_snapshot || jsonb_build_array(jsonb_build_object('product_id',v_product.id,'product_name',v_product.name,'unit_price_cents',v_product.price_cents,'quantity',v_quantity));
 end loop;
 return v_snapshot;
end $$;
revoke all on function public.snapshot_order_items(jsonb) from public,anon,authenticated,service_role;
-- No direct INSERT/UPDATE policies: all mutations pass authorized transactional RPCs.
create function public.create_order(p_request_id uuid,p_items jsonb,p_fulfillment text,p_address text,p_desired_date date)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
 v_user uuid := auth.uid(); v_phone text; v_existing uuid; v_id uuid;
 v_snapshots jsonb;
 v_subtotal bigint := 0; v_fee integer; v_address text;
 v_today date := (current_timestamp at time zone 'America/Sao_Paulo')::date;
begin
 select u.phone into v_phone from auth.users u where u.id = v_user and u.phone_confirmed_at is not null and coalesce(u.phone,'') <> '';
 if v_phone is null then raise exception 'Acesso de cliente indisponível'; end if;
 if p_request_id is null then raise exception 'Solicitação inválida'; end if;
 perform pg_advisory_xact_lock(hashtextextended(v_user::text || ':' || p_request_id::text,0));
 select id into v_existing from public.orders where user_id = v_user and request_id = p_request_id;
 if v_existing is not null then return v_existing; end if;
 if p_fulfillment is null or p_fulfillment not in ('pickup','delivery') then raise exception 'Modalidade inválida'; end if;
 v_address := case when p_fulfillment = 'delivery' then nullif(trim(p_address),'') else null end;
 if p_fulfillment = 'delivery' and (v_address is null or length(v_address) > 1000) then raise exception 'Informe o endereço para entrega'; end if;
 select case when p_fulfillment = 'delivery' then delivery_fee_cents else 0 end into v_fee from public.settings where id = true for share;
 if v_fee is null then raise exception 'Operação indisponível'; end if;
 if p_desired_date is null or p_desired_date < v_today + 2 then raise exception 'Data indisponível'; end if;
 perform 1 from public.opening_hours where weekday = extract(dow from p_desired_date) and is_open for share;
 if not found then raise exception 'Data indisponível'; end if;
 v_snapshots := public.snapshot_order_items(p_items);
 select sum(item.unit_price_cents::bigint * item.quantity) into v_subtotal
  from jsonb_to_recordset(v_snapshots) as item(unit_price_cents integer,quantity integer);
 if v_subtotal + v_fee > 2147483647 then raise exception 'Valor excede o limite da solicitação'; end if;
 v_id := gen_random_uuid();
 insert into public.orders(id,user_id,customer_phone,request_id,fulfillment,address,desired_date,subtotal_cents,delivery_fee_cents,estimated_total_cents)
 values(v_id,v_user,v_phone,p_request_id,p_fulfillment,v_address,p_desired_date,v_subtotal::integer,v_fee,(v_subtotal+v_fee)::integer);
 insert into public.order_items(order_id,product_id,product_name,unit_price_cents,quantity)
 select v_id,item.product_id,item.product_name,item.unit_price_cents,item.quantity
 from jsonb_to_recordset(v_snapshots) as item(product_id uuid,product_name text,unit_price_cents integer,quantity integer);
 return v_id;
end $$;
revoke all on function public.create_order(uuid,jsonb,text,text,date) from public,anon;
grant execute on function public.create_order(uuid,jsonb,text,text,date) to authenticated;


-- 20261003040000_review.sql
-- All administrative changes are atomic and allowed only during analysis.
create function public.review_order(p_order_id uuid,p_items jsonb,p_fulfillment text,p_address text,p_final_total integer,p_decision text)
returns void language plpgsql security definer set search_path = '' as $$
declare
 v_order public.orders%rowtype; v_snapshots jsonb;
 v_address text;
begin
 if auth.uid() is null or not public.is_admin() then raise exception 'Acesso negado'; end if;
 select * into v_order from public.orders where id = p_order_id for update;
 if not found then raise exception 'Pedido indisponível'; end if;
 if v_order.status <> 'analysis' then raise exception 'O pedido não está mais em análise'; end if;
 if p_decision is null or p_decision not in ('save','approve','refuse') then raise exception 'Decisão inválida'; end if;
 -- Refusal records only the decision, never unsaved form edits.
 if p_decision = 'refuse' then
  update public.orders set status = 'refused' where id = p_order_id;
  return;
 end if;
 if p_final_total is null or p_final_total <= 0 then raise exception 'Informe um valor final positivo'; end if;
 if p_fulfillment is null or p_fulfillment not in ('pickup','delivery') then raise exception 'Modalidade inválida'; end if;
 v_address := case when p_fulfillment = 'delivery' then nullif(trim(p_address),'') else null end;
 if p_fulfillment = 'delivery' and (v_address is null or length(v_address) > 1000) then raise exception 'Informe o endereço para entrega'; end if;
 v_snapshots := public.snapshot_order_items(p_items);
 delete from public.order_items where order_id = p_order_id;
 insert into public.order_items(order_id,product_id,product_name,unit_price_cents,quantity)
 select p_order_id,item.product_id,item.product_name,item.unit_price_cents,item.quantity
 from jsonb_to_recordset(v_snapshots) as item(product_id uuid,product_name text,unit_price_cents integer,quantity integer);
 -- Keep original subtotal, delivery fee and estimated total as immutable snapshots.
 update public.orders set fulfillment = p_fulfillment,address = v_address,final_total_cents = p_final_total,
  status = case when p_decision = 'approve' then 'awaiting_payment' else 'analysis' end
 where id = p_order_id;
end $$;
revoke all on function public.review_order(uuid,jsonb,text,text,integer,text) from public,anon;
grant execute on function public.review_order(uuid,jsonb,text,text,integer,text) to authenticated;
alter table public.orders add constraint approved_order_has_final_total check(status not in ('awaiting_payment','paid') or final_total_cents is not null);


-- 20261003050000_payments.sql
create table public.payments (
  order_id uuid primary key references public.orders(id) on delete cascade,
  amount_cents integer not null check(amount_cents > 0),
  idempotency_key uuid not null unique default gen_random_uuid(),
  checkout_request jsonb,
  remote_order_id text unique,
  checkout_url text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  check((remote_order_id is null) = (checkout_url is null))
);

alter table public.payments enable row level security;
create policy "owner or admin read payment" on public.payments
  for select to authenticated
  using(exists(
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
  ));

create function public.prepare_payment(p_order_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders%rowtype;
  v_payment public.payments%rowtype;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Acesso negado';
  end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or v_order.status <> 'awaiting_payment' or v_order.final_total_cents is null then
    raise exception 'A cobrança exige um pedido aprovado';
  end if;
  insert into public.payments(order_id,amount_cents)
    values(p_order_id,v_order.final_total_cents) on conflict(order_id) do nothing;
  select * into v_payment from public.payments where order_id = p_order_id;
  if v_payment.amount_cents <> v_order.final_total_cents then
    raise exception 'O valor aprovado diverge da cobrança';
  end if;
  return to_jsonb(v_payment);
end $$;
revoke all on function public.prepare_payment(uuid) from public,anon;
grant execute on function public.prepare_payment(uuid) to authenticated;

-- Server-only operations: browser roles cannot fabricate a checkout or paid status.
create function public.freeze_checkout_request(p_order_id uuid,p_request jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders%rowtype;
  v_request jsonb;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or v_order.status <> 'awaiting_payment' or p_request is null then
    raise exception 'Cobrança indisponível';
  end if;
  update public.payments set checkout_request = coalesce(checkout_request,p_request)
    where order_id = p_order_id returning checkout_request into v_request;
  if v_request is null then
    raise exception 'Cobrança não reservada';
  end if;
  return v_request;
end $$;

create function public.attach_payment(
  p_order_id uuid,p_remote_id text,p_checkout_url text,p_amount integer
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders%rowtype;
  v_payment public.payments%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  select * into v_payment from public.payments where order_id = p_order_id for update;
  if v_order.id is null or v_payment.order_id is null
      or v_order.status <> 'awaiting_payment'
      or p_amount is distinct from v_payment.amount_cents
      or p_amount is distinct from v_order.final_total_cents
      or p_remote_id is null or p_checkout_url is null then
    raise exception 'Cobrança inválida';
  end if;
  if v_payment.remote_order_id is not null and v_payment.remote_order_id <> p_remote_id then
    raise exception 'A cobrança já possui outra referência';
  end if;
  update public.payments set remote_order_id = p_remote_id,checkout_url = p_checkout_url
    where order_id = p_order_id;
end $$;

create function public.mark_order_paid(p_order_id uuid,p_remote_id text,p_amount integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders%rowtype;
  v_payment public.payments%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  select * into v_payment from public.payments where order_id = p_order_id for update;
  if v_order.id is null or v_payment.order_id is null
      or v_payment.remote_order_id is distinct from p_remote_id
      or v_payment.amount_cents is distinct from p_amount
      or v_order.final_total_cents is distinct from p_amount then
    raise exception 'Confirmação divergente';
  end if;
  if v_order.status = 'paid' then
    return false;
  end if;
  if v_order.status <> 'awaiting_payment' then
    raise exception 'Pedido não aguarda pagamento';
  end if;
  update public.payments set paid_at = current_timestamp where order_id = p_order_id;
  update public.orders set status = 'paid' where id = p_order_id;
  return true;
end $$;

revoke all on function public.freeze_checkout_request(uuid,jsonb) from public,anon,authenticated;
revoke all on function public.attach_payment(uuid,text,text,integer) from public,anon,authenticated;
revoke all on function public.mark_order_paid(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.freeze_checkout_request(uuid,jsonb) to service_role;
grant execute on function public.attach_payment(uuid,text,text,integer) to service_role;
grant execute on function public.mark_order_paid(uuid,text,integer) to service_role;


-- 20261106010000_guest_orders.sql
-- Customers can submit without an Auth account. Telephone is contact, not identity.
alter table public.orders alter column user_id drop not null;
alter table public.orders add column guest_access_hash text;
alter table public.orders add constraint order_has_private_owner check (
  (user_id is not null and guest_access_hash is null)
  or (user_id is null and guest_access_hash is not null and guest_access_hash ~ '^[a-f0-9]{64}$')
);
create index orders_guest_created on public.orders(guest_access_hash,created_at desc) where user_id is null;
create unique index guest_request_once on public.orders(request_id) where user_id is null;

-- RLS remains owner/admin-only. Guest access is checked by the server, never by phone.
create function public.create_guest_order(
 p_request_id uuid,p_guest_access_hash text,p_phone text,p_items jsonb,
 p_fulfillment text,p_address text,p_desired_date date
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
 v_existing public.orders%rowtype; v_id uuid; v_snapshots jsonb;
 v_subtotal bigint := 0; v_fee integer; v_address text;
 v_today date := (current_timestamp at time zone 'America/Sao_Paulo')::date;
begin
 if p_request_id is null or p_guest_access_hash is null or p_guest_access_hash !~ '^[a-f0-9]{64}$' then raise exception 'Solicitação inválida'; end if;
 if p_phone is null or p_phone !~ '^\+55[1-9][0-9][2-9][0-9]{7,8}$' then raise exception 'Informe um telefone válido'; end if;
 perform pg_advisory_xact_lock(hashtextextended('guest:' || p_request_id::text,0));
 select * into v_existing from public.orders where request_id = p_request_id and user_id is null;
 if found then
  if v_existing.guest_access_hash <> p_guest_access_hash then raise exception 'Solicitação inválida'; end if;
  return v_existing.id;
 end if;
 if (select count(*) from public.orders where guest_access_hash = p_guest_access_hash and created_at > current_timestamp - interval '1 hour') >= 10 then raise exception 'Aguarde antes de enviar outra solicitação'; end if;
 if p_fulfillment is null or p_fulfillment not in ('pickup','delivery') then raise exception 'Modalidade inválida'; end if;
 v_address := case when p_fulfillment = 'delivery' then nullif(trim(p_address),'') else null end;
 if p_fulfillment = 'delivery' and (v_address is null or length(v_address) > 1000) then raise exception 'Informe o endereço para entrega'; end if;
 select case when p_fulfillment = 'delivery' then delivery_fee_cents else 0 end into v_fee from public.settings where id = true for share;
 if v_fee is null then raise exception 'Operação indisponível'; end if;
 if p_desired_date is null or p_desired_date < v_today + 2 then raise exception 'Data indisponível'; end if;
 perform 1 from public.opening_hours where weekday = extract(dow from p_desired_date) and is_open for share;
 if not found then raise exception 'Data indisponível'; end if;
 v_snapshots := public.snapshot_order_items(p_items);
 select sum(item.unit_price_cents::bigint * item.quantity) into v_subtotal
  from jsonb_to_recordset(v_snapshots) as item(unit_price_cents integer,quantity integer);
 if v_subtotal + v_fee > 2147483647 then raise exception 'Valor excede o limite da solicitação'; end if;
 v_id := gen_random_uuid();
 insert into public.orders(id,user_id,guest_access_hash,customer_phone,request_id,fulfillment,address,desired_date,subtotal_cents,delivery_fee_cents,estimated_total_cents)
 values(v_id,null,p_guest_access_hash,p_phone,p_request_id,p_fulfillment,v_address,p_desired_date,v_subtotal::integer,v_fee,(v_subtotal+v_fee)::integer);
 insert into public.order_items(order_id,product_id,product_name,unit_price_cents,quantity)
 select v_id,item.product_id,item.product_name,item.unit_price_cents,item.quantity
 from jsonb_to_recordset(v_snapshots) as item(product_id uuid,product_name text,unit_price_cents integer,quantity integer);
 return v_id;
end $$;
revoke all on function public.create_guest_order(uuid,text,text,jsonb,text,text,date) from public,anon,authenticated;
grant execute on function public.create_guest_order(uuid,text,text,jsonb,text,text,date) to service_role;


-- 20261106020000_catalog_units_and_grants.sql
alter table public.products add column category text not null default 'Da cozinha da Jana' check(length(trim(category)) between 1 and 80);
alter table public.products add column selling_unit text not null default 'un' check(selling_unit in ('un','kg'));
alter table public.order_items add column selling_unit text not null default 'un' check(selling_unit in ('un','kg'));

-- Keep a unit snapshot even when the product is later changed or removed.
create function public.snapshot_item_selling_unit() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
 if new.product_id is not null then
  select p.selling_unit into new.selling_unit from public.products p where p.id = new.product_id;
 end if;
 new.selling_unit := coalesce(new.selling_unit,'un');
 return new;
end $$;
revoke all on function public.snapshot_item_selling_unit() from public,anon,authenticated,service_role;
create trigger order_item_unit_snapshot before insert on public.order_items
for each row execute function public.snapshot_item_selling_unit();

-- Explicit grants also support new Supabase projects with automatic exposure disabled.
grant usage on schema public to anon,authenticated,service_role;
grant select on public.settings,public.opening_hours,public.products to anon,authenticated;
grant select on public.admin_users,public.orders,public.order_items,public.payments to authenticated;
grant insert,update on public.products to authenticated;
grant update on public.settings,public.opening_hours to authenticated;
grant select,insert,update,delete on public.admin_users,public.settings,public.opening_hours,public.products,public.orders,public.order_items,public.payments to service_role;


commit;

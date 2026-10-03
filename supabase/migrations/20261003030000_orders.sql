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

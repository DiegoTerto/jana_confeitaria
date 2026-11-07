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

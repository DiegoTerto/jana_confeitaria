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

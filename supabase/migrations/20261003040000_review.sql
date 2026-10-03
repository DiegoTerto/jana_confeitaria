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

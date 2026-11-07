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

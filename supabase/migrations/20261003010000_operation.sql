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

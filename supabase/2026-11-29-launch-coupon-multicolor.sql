-- Launch coupon (NOAM15, 15% until 13.12.2026) + multicolor filaments (משי קשת, משי מולטיקולור)
-- Run once in the Supabase SQL Editor (project noamaker) BEFORE deploying the site changes.
alter table public.colors add column if not exists swatch text;

insert into public.colors (id, name, hex, swatch, in_stock, sort_order)
select coalesce((select max(id) from public.colors),0) + 1, 'משי קשת', '#e0559a',
  'linear-gradient(135deg,#e53935 0%,#fb8c00 20%,#fdd835 38%,#43a047 56%,#1e88e5 74%,#8e24aa 100%)', true, 180
where not exists (select 1 from public.colors where name = 'משי קשת');

insert into public.colors (id, name, hex, swatch, in_stock, sort_order)
select coalesce((select max(id) from public.colors),0) + 1, 'משי מולטיקולור', '#b8862e',
  'linear-gradient(135deg,#d4af37 0%,#c0703a 30%,#3f8a5a 62%,#5e3c99 100%)', true, 190
where not exists (select 1 from public.colors where name = 'משי מולטיקולור');

create table if not exists public.coupons (
  code text primary key check (code = upper(code)),
  percent int check (percent between 1 and 100),
  amount int check (amount > 0),
  label text,
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  max_uses int,
  uses int not null default 0,
  created_at timestamptz not null default now(),
  check ((percent is null) <> (amount is null))
);
alter table public.coupons enable row level security;
drop policy if exists coupons_admin_all on public.coupons;
create policy coupons_admin_all on public.coupons for all to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

insert into public.coupons (code, percent, label, ends_at) values
  ('NOAM15', 15, 'הנחת השקה 15%', '2026-12-13 23:59:59+02'),
  ('NAOM15', 15, 'הנחת השקה 15%', '2026-12-13 23:59:59+02')
on conflict (code) do nothing;

alter table public.orders add column if not exists subtotal int;
alter table public.orders add column if not exists coupon_code text;
alter table public.orders add column if not exists discount int not null default 0;

create or replace function public.check_coupon(p_code text)
returns table (code text, percent int, amount int, label text)
language sql stable security definer set search_path to ''
as $$
  select c.code, c.percent, c.amount, c.label from public.coupons c
  where c.code = upper(trim(p_code)) and c.active
    and (c.starts_at is null or now() >= c.starts_at)
    and (c.ends_at is null or now() <= c.ends_at)
    and (c.max_uses is null or c.uses < c.max_uses);
$$;
revoke all on function public.check_coupon(text) from public;
grant execute on function public.check_coupon(text) to anon, authenticated;

drop function if exists public.place_order(text, text, text, text, jsonb);
create or replace function public.place_order(p_name text, p_address text, p_phone text, p_notes text, p_items jsonb, p_coupon text default null)
returns integer language plpgsql security definer set search_path to ''
as $function$
declare
  v_order_id bigint; v_order_no int; v_total int := 0; it jsonb; v_color public.colors%rowtype; v_n int;
  v_cp record; v_discount int := 0; v_code text;
begin
  v_n := jsonb_array_length(coalesce(p_items, '[]'::jsonb));
  if v_n = 0 or v_n > 30 then raise exception 'invalid items'; end if;

  insert into public.orders (customer_name, address, phone, notes, total, due_date)
  values (trim(p_name), trim(p_address), trim(p_phone), nullif(trim(coalesce(p_notes,'')), ''), 0, current_date + 5)
  returning id, order_no into v_order_id, v_order_no;

  for it in select * from jsonb_array_elements(p_items) loop
    v_color := null;
    if (it->>'color_id') is not null then
      select * into v_color from public.colors c where c.id = (it->>'color_id')::bigint;
    end if;
    insert into public.order_items (order_id, sku, name, color_id, color_name, color_hex, qty, unit_price)
    values (v_order_id, it->>'sku', it->>'name', v_color.id, v_color.name, coalesce(v_color.swatch, v_color.hex),
            (it->>'qty')::int, (it->>'unit_price')::int);
    v_total := v_total + (it->>'qty')::int * (it->>'unit_price')::int;
  end loop;

  if nullif(trim(coalesce(p_coupon,'')), '') is not null then
    select * into v_cp from public.check_coupon(p_coupon);
    if found then
      v_discount := least(v_total, coalesce(v_cp.amount, round(v_total * v_cp.percent / 100.0)::int));
      if v_discount > 0 then v_code := v_cp.code; update public.coupons set uses = uses + 1 where code = v_code; end if;
    end if;
  end if;

  update public.orders
     set subtotal = v_total, discount = v_discount, total = v_total - v_discount,
         coupon_code = v_code
   where id = v_order_id;
  return v_order_no;
end $function$;
revoke all on function public.place_order(text, text, text, text, jsonb, text) from public;
grant execute on function public.place_order(text, text, text, text, jsonb, text) to anon, authenticated;

-- VitaNova.ci — Schéma initial Supabase
create extension if not exists pgcrypto;

create table if not exists public.categories (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 slug text not null unique,
 description text,
 created_at timestamptz not null default now()
);

create table if not exists public.products (
 id uuid primary key default gen_random_uuid(),
 category_id uuid references public.categories(id) on delete set null,
 name text not null,
 slug text not null unique,
 description text,
 price numeric(12,2) not null check (price >= 0),
 compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= 0),
 image_url text,
 stock integer not null default 0 check (stock >= 0),
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null default 'admin' check (role in ('admin','manager')),
 created_at timestamptz not null default now()
);

create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(),
 reference text not null unique default ('VN-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))),
 customer_name text not null,
 phone text not null,
 email text,
 city text not null,
 district text not null,
 address text not null,
 notes text,
 payment_method text not null check (payment_method in ('cash_on_delivery','mobile_money')),
 payment_status text not null default 'unpaid' check (payment_status in ('unpaid','pending','paid','failed','refunded')),
 status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
 total_amount numeric(12,2) not null check (total_amount >= 0),
 currency text not null default 'XOF',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 product_id uuid references public.products(id) on delete set null,
 product_name text not null,
 unit_price numeric(12,2) not null check (unit_price >= 0),
 quantity integer not null check (quantity > 0),
 line_total numeric(12,2) generated always as (unit_price * quantity) stored
);

create index if not exists products_active_created_idx on public.products(is_active,created_at desc);
create index if not exists orders_created_idx on public.orders(created_at desc);
create index if not exists orders_reference_idx on public.orders(reference);

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.admin_users enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Public: lecture des produits actifs uniquement.
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products for select using (is_active = true);
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories for select using (true);

-- Administrateurs: contrôle via la table admin_users.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.admin_users where user_id = auth.uid()) $$;

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins read admin users" on public.admin_users;
create policy "Admins read admin users" on public.admin_users for select to authenticated using (public.is_admin());
drop policy if exists "Admins read orders" on public.orders;
create policy "Admins read orders" on public.orders for select to authenticated using (public.is_admin());
drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins read order items" on public.order_items;
create policy "Admins read order items" on public.order_items for select to authenticated using (public.is_admin());

-- Création publique d'une commande: prix et stock revérifiés côté PostgreSQL.
create or replace function public.create_public_order(order_data jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  new_order_id uuid;
  new_reference text;
  item jsonb;
  p public.products%rowtype;
  qty integer;
  calculated_total numeric(12,2) := 0;
  method text;
begin
  if coalesce(trim(order_data->>'customer_name'),'') = '' or
     coalesce(trim(order_data->>'phone'),'') = '' or
     coalesce(trim(order_data->>'city'),'') = '' or
     coalesce(trim(order_data->>'district'),'') = '' or
     coalesce(trim(order_data->>'address'),'') = '' then
    raise exception 'Veuillez renseigner toutes les coordonnées obligatoires.';
  end if;
  method := order_data->>'payment_method';
  if method not in ('cash_on_delivery','mobile_money') then raise exception 'Mode de paiement invalide.'; end if;
  if jsonb_typeof(order_data->'items') <> 'array' or jsonb_array_length(order_data->'items') = 0 then
    raise exception 'Le panier est vide.';
  end if;

  for item in select * from jsonb_array_elements(order_data->'items') loop
    select * into p from public.products where id = (item->>'product_id')::uuid and is_active = true for update;
    if not found then raise exception 'Un article n’est plus disponible.'; end if;
    qty := (item->>'quantity')::integer;
    if qty < 1 or p.stock < qty then raise exception 'Stock insuffisant pour %.', p.name; end if;
    calculated_total := calculated_total + p.price * qty;
  end loop;

  insert into public.orders(customer_name,phone,email,city,district,address,notes,payment_method,total_amount)
  values(trim(order_data->>'customer_name'),trim(order_data->>'phone'),nullif(trim(order_data->>'email'),''),
    trim(order_data->>'city'),trim(order_data->>'district'),trim(order_data->>'address'),
    nullif(trim(order_data->>'notes'),''),method,calculated_total)
  returning id, reference into new_order_id, new_reference;

  for item in select * from jsonb_array_elements(order_data->'items') loop
    select * into p from public.products where id = (item->>'product_id')::uuid for update;
    qty := (item->>'quantity')::integer;
    insert into public.order_items(order_id,product_id,product_name,unit_price,quantity)
    values(new_order_id,p.id,p.name,p.price,qty);
    update public.products set stock = stock - qty, updated_at = now() where id = p.id;
  end loop;
  return new_reference;
end;
$$;

-- Fonction de suivi: seules les données non sensibles sont retournées,
-- et la référence + téléphone doivent correspondre.
create or replace function public.track_public_order(order_reference text, customer_phone text)
returns jsonb language sql stable security definer set search_path = public
as $$
 select jsonb_build_object('reference',reference,'status',status,'total_amount',total_amount,'created_at',created_at)
 from public.orders
 where reference = upper(trim(order_reference)) and phone = trim(customer_phone)
 limit 1
$$;

revoke all on function public.create_public_order(jsonb) from public;
grant execute on function public.create_public_order(jsonb) to anon, authenticated;
revoke all on function public.track_public_order(text,text) from public;
grant execute on function public.track_public_order(text,text) to anon, authenticated;

-- Ne pas donner de droits directs de lecture aux visiteurs sur les commandes.
revoke all on public.orders from anon, authenticated;
revoke all on public.order_items from anon, authenticated;
grant select, insert, update, delete on public.products, public.categories to authenticated;
grant select on public.products, public.categories to anon;
grant select on public.admin_users to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;

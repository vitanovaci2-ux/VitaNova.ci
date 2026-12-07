-- VitaNova.ci — Support client + infos du site (à exécuter UNE fois dans Supabase > SQL Editor)
-- Nécessite que schema.sql ait déjà été exécuté (fonction public.is_admin()).

-- 1) Infos du site (une seule ligne, id = 1) ---------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  announcement text,
  announcement_active boolean not null default false,
  phone text,
  whatsapp text,
  email text,
  address text,
  opening_hours text,
  updated_at timestamptz not null default now()
);
insert into public.site_settings(id) values (1) on conflict (id) do nothing;

-- 2) FAQ gérée par l'admin ----------------------------------------------------
create table if not exists public.faq_items (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3) Demandes de support des clients ------------------------------------------
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('SP-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8))),
  customer_name text not null,
  phone text not null,
  email text,
  order_reference text,
  topic text not null default 'autre' check (topic in ('commande','livraison','produit','paiement','autre')),
  message text not null,
  status text not null default 'new' check (status in ('new','in_progress','resolved')),
  admin_reply text,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists support_tickets_created_idx on public.support_tickets(created_at desc);
create index if not exists support_tickets_status_idx on public.support_tickets(status);

alter table public.site_settings enable row level security;
alter table public.faq_items enable row level security;
alter table public.support_tickets enable row level security;

-- Lecture publique des infos et de la FAQ publiée
drop policy if exists "Public read settings" on public.site_settings;
create policy "Public read settings" on public.site_settings for select using (true);
drop policy if exists "Admins manage settings" on public.site_settings;
create policy "Admins manage settings" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read published faq" on public.faq_items;
create policy "Public read published faq" on public.faq_items for select using (is_published = true);
drop policy if exists "Admins manage faq" on public.faq_items;
create policy "Admins manage faq" on public.faq_items for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Les tickets : aucun accès direct pour les visiteurs, seulement l'admin
drop policy if exists "Admins read tickets" on public.support_tickets;
create policy "Admins read tickets" on public.support_tickets for select to authenticated using (public.is_admin());
drop policy if exists "Admins update tickets" on public.support_tickets;
create policy "Admins update tickets" on public.support_tickets for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins delete tickets" on public.support_tickets;
create policy "Admins delete tickets" on public.support_tickets for delete to authenticated using (public.is_admin());

-- Envoi d'une demande par un visiteur (validation + anti-spam côté PostgreSQL)
create or replace function public.create_support_ticket(ticket_data jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := trim(coalesce(ticket_data->>'customer_name',''));
  v_phone text := trim(coalesce(ticket_data->>'phone',''));
  v_email text := nullif(trim(coalesce(ticket_data->>'email','')),'');
  v_order text := nullif(upper(trim(coalesce(ticket_data->>'order_reference',''))),'');
  v_topic text := coalesce(ticket_data->>'topic','autre');
  v_message text := trim(coalesce(ticket_data->>'message',''));
  v_reference text;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 100 then raise exception 'Veuillez indiquer votre nom.'; end if;
  if char_length(v_phone) < 6 or char_length(v_phone) > 30 then raise exception 'Numéro de téléphone invalide.'; end if;
  if v_email is not null and (char_length(v_email) > 200 or position('@' in v_email) = 0) then raise exception 'Adresse e-mail invalide.'; end if;
  if v_order is not null and char_length(v_order) > 40 then raise exception 'Référence de commande invalide.'; end if;
  if v_topic not in ('commande','livraison','produit','paiement','autre') then raise exception 'Sujet invalide.'; end if;
  if char_length(v_message) < 10 or char_length(v_message) > 2000 then raise exception 'Votre message doit contenir entre 10 et 2000 caractères.'; end if;

  if (select count(*) from public.support_tickets where phone = v_phone and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Trop de demandes envoyées. Réessayez plus tard.';
  end if;

  insert into public.support_tickets(customer_name, phone, email, order_reference, topic, message)
  values (v_name, v_phone, v_email, v_order, v_topic, v_message)
  returning reference into v_reference;
  return v_reference;
end;
$$;

-- Suivi d'une demande : référence + téléphone doivent correspondre
create or replace function public.track_support_ticket(ticket_reference text, customer_phone text)
returns jsonb language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
    'reference', reference, 'topic', topic, 'message', message, 'status', status,
    'admin_reply', admin_reply, 'replied_at', replied_at, 'created_at', created_at)
  from public.support_tickets
  where reference = upper(trim(ticket_reference)) and phone = trim(customer_phone)
  limit 1
$$;

revoke all on function public.create_support_ticket(jsonb) from public;
grant execute on function public.create_support_ticket(jsonb) to anon, authenticated;
revoke all on function public.track_support_ticket(text,text) from public;
grant execute on function public.track_support_ticket(text,text) to anon, authenticated;

revoke all on public.support_tickets from anon, authenticated;
grant select, update, delete on public.support_tickets to authenticated;
grant select on public.site_settings, public.faq_items to anon;
grant select, insert, update on public.site_settings to authenticated;
grant select, insert, update, delete on public.faq_items to authenticated;

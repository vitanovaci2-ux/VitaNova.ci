-- VitaNova.ci — Lien vers la page Facebook (à exécuter une fois dans Supabase > SQL Editor)
alter table public.site_settings add column if not exists facebook_url text;

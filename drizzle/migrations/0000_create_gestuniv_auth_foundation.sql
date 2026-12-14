create type public.app_role as enum ('administrateur', 'direction', 'scolarite', 'enseignant', 'comptable', 'etudiant');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nom text not null default '',
  prenom text not null default '',
  email text not null unique,
  telephone text,
  actif boolean not null default true,
  created_at timestamptz not null default now()
);

grant select on public.profiles to authenticated;
grant update (nom, prenom, telephone) on public.profiles to authenticated;
grant all on public.profiles to service_role;

alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;

alter table public.user_roles enable row level security;

create table public.journal_connexions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  evenement text not null check (evenement in ('connexion', 'deconnexion', 'echec', 'changement_mot_de_passe')),
  adresse_ip text,
  user_agent text,
  created_at timestamptz not null default now()
);

grant select on public.journal_connexions to authenticated;
grant all on public.journal_connexions to service_role;

alter table public.journal_connexions enable row level security;

create index journal_connexions_user_id_created_at_idx on public.journal_connexions (user_id, created_at desc);
create index journal_connexions_created_at_idx on public.journal_connexions (created_at desc);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  )
$$;

create policy "Utilisateur et administrateur peuvent lire les profils"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'administrateur')));

create policy "Utilisateur peut modifier son profil"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "Utilisateur et administrateur peuvent lire les roles"
on public.user_roles for select to authenticated
using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'administrateur')));

create policy "Administrateur peut lire le journal"
on public.journal_connexions for select to authenticated
using ((select public.has_role((select auth.uid()), 'administrateur')));

do $$
begin
  if exists (select 1 from pg_policies where roles && array['public', 'anon']::name[] and concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\(') then
    raise exception 'a policy that calls has_role still applies to anon: add to authenticated before this revoke';
  end if;
end $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nom, prenom, email, telephone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nom', ''),
    coalesce(new.raw_user_meta_data ->> 'prenom', ''),
    lower(new.email),
    nullif(new.raw_user_meta_data ->> 'telephone', '')
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.journaliser_evenement(
  _evenement text,
  _adresse_ip text default null,
  _user_agent text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentification requise';
  end if;
  if _evenement not in ('connexion', 'deconnexion', 'changement_mot_de_passe') then
    raise exception 'Evenement non autorise';
  end if;
  insert into public.journal_connexions (user_id, evenement, adresse_ip, user_agent)
  values ((select auth.uid()), _evenement, nullif(left(_adresse_ip, 100), ''), nullif(left(_user_agent, 500), ''));
end;
$$;

revoke execute on function public.journaliser_evenement(text, text, text) from public, anon;
grant execute on function public.journaliser_evenement(text, text, text) to authenticated, service_role;

create or replace function public.journaliser_echec(
  _email text,
  _adresse_ip text default null,
  _user_agent text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _user_id uuid;
begin
  if _email is null or length(_email) > 255 then
    return;
  end if;
  select id into _user_id from public.profiles where email = lower(trim(_email)) limit 1;
  if _user_id is not null then
    insert into public.journal_connexions (user_id, evenement, adresse_ip, user_agent)
    values (_user_id, 'echec', nullif(left(_adresse_ip, 100), ''), nullif(left(_user_agent, 500), ''));
  end if;
end;
$$;

revoke execute on function public.journaliser_echec(text, text, text) from public, anon, authenticated;
grant execute on function public.journaliser_echec(text, text, text) to service_role;

create or replace function public.has_role(_user_id uuid, _role public.app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles r join public.profiles p on p.id = r.user_id where r.user_id = _user_id and r.role = _role and p.actif); $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
alter policy "Utilisateur peut modifier son profil" on public.profiles using (id = (select auth.uid()) and actif) with check (id = (select auth.uid()) and actif);
alter table public.profiles add constraint profiles_nom_length check (length(nom) <= 100), add constraint profiles_prenom_length check (length(prenom) <= 100), add constraint profiles_email_length check (length(email) <= 255), add constraint profiles_telephone_format check (telephone is null or (length(telephone) <= 30 and telephone ~ '^[+0-9 ().-]*$'));
create or replace function public.remplacer_roles(_user_id uuid, _roles public.app_role[]) returns void language plpgsql security definer set search_path = public as $$ begin
if coalesce(cardinality(_roles),0) = 0 then raise exception 'Attribuez au moins un role'; end if;
if not exists(select 1 from public.profiles where id = _user_id) then raise exception 'Utilisateur introuvable'; end if;
delete from public.user_roles where user_id = _user_id and not (role = any(_roles));
insert into public.user_roles (user_id, role) select _user_id, unnest(_roles) on conflict(user_id,role) do nothing;
end; $$;
revoke execute on function public.remplacer_roles(uuid, public.app_role[]) from public, anon, authenticated;
grant execute on function public.remplacer_roles(uuid, public.app_role[]) to service_role;
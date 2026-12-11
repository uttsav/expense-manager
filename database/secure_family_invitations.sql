create unique index if not exists family_members_one_family_per_user on public.family_members(user_id);
create schema if not exists private;
create table private.family_invitations (code_hash text primary key, family_id uuid not null references public.families(id) on delete cascade, expires_at timestamptz not null, used_at timestamptz);
alter table private.family_invitations enable row level security;
revoke all on private.family_invitations from public, anon, authenticated;
create function public.generate_family_invitation() returns text language plpgsql security definer set search_path='' as $$
declare fid uuid; token text;
begin
if auth.uid() is null then raise exception 'Authentication required'; end if;
select family_id into fid from public.family_members where user_id=auth.uid() and role='owner';
if fid is null then raise exception 'Only family owners can invite'; end if;
token := encode(extensions.gen_random_bytes(24),'hex');
insert into private.family_invitations(code_hash,family_id,expires_at) values(encode(extensions.digest(token,'sha256'),'hex'),fid,now()+interval '24 hours');
return token;
end $$;
create function public.join_family(invitation_code text, member_name text) returns uuid language plpgsql security definer set search_path='' as $$
declare fid uuid;
begin
if auth.uid() is null then raise exception 'Authentication required'; end if;
if nullif(trim(member_name),'') is null or length(trim(member_name))>100 then raise exception 'Enter a valid name'; end if;
if exists(select 1 from public.family_members where user_id=auth.uid()) then raise exception 'Already belongs to a family'; end if;
if invitation_code is null or trim(invitation_code) !~ '^[0-9a-fA-F]{48}$' then raise exception 'Invalid or expired invitation'; end if;
update private.family_invitations set used_at=now() where code_hash=encode(extensions.digest(lower(trim(invitation_code)),'sha256'),'hex') and used_at is null and expires_at>now() returning family_id into fid;
if fid is null then raise exception 'Invalid or expired invitation'; end if;
insert into public.family_members(family_id,user_id,name,role) values(fid,auth.uid(),trim(member_name),'member');
return fid;
end $$;
revoke all on function public.generate_family_invitation(), public.join_family(text,text) from public,anon;
grant execute on function public.generate_family_invitation(), public.join_family(text,text) to authenticated;
revoke insert,update,delete on public.family_members from anon,authenticated;

create table public.klaseko_sync_keys (
 owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 secret text not null check(length(secret)=44),
 salt text not null check(length(salt)=24)
);
alter table public.klaseko_sync_keys enable row level security;
revoke all on public.klaseko_sync_keys from public,anon,authenticated;
grant select,insert on public.klaseko_sync_keys to authenticated;
create policy own_sync_key on public.klaseko_sync_keys for all to authenticated using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
alter table public.teacher_backups add column previous_ciphertext jsonb;
create or replace function public.klaseko_revision() returns trigger language plpgsql set search_path='' as $$
begin
 new.previous_ciphertext=old.ciphertext;
 new.updated_at=clock_timestamp();
 new.revision=gen_random_uuid();
 return new;
end
$$;

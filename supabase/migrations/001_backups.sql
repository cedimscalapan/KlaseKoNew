begin;
create table public.teacher_backups (
 owner uuid primary key references auth.users(id) on delete cascade,
 ciphertext jsonb not null check (jsonb_typeof(ciphertext)='object' and ciphertext ?& array['v','salt','iv','body'] and octet_length(ciphertext::text) < 4000000),
 updated_at timestamptz not null default now()
);
alter table public.teacher_backups enable row level security;
revoke all on public.teacher_backups from public, anon;
grant select,insert,update,delete on public.teacher_backups to authenticated;
create policy "teacher owns encrypted snapshot" on public.teacher_backups for all to authenticated using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
commit;

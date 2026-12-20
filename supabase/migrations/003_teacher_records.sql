begin;

create table public.teacher_records (
  owner uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and octet_length(payload::text) < 4000000
  ),
  version bigint not null default 1 check (version > 0),
  updated_at timestamptz not null default now()
);

alter table public.teacher_records enable row level security;
revoke all on public.teacher_records from public, anon;
grant select, insert, update on public.teacher_records to authenticated;

create policy teacher_records_read_own on public.teacher_records
  for select to authenticated using ((select auth.uid()) = owner);
create policy teacher_records_insert_own on public.teacher_records
  for insert to authenticated with check ((select auth.uid()) = owner);
create policy teacher_records_update_own on public.teacher_records
  for update to authenticated using ((select auth.uid()) = owner)
  with check ((select auth.uid()) = owner);

create or replace function public.save_teacher_records(
  p_payload jsonb,
  p_expected_version bigint
)
returns table(saved boolean, version bigint)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  next_version bigint;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if p_expected_version is null or p_expected_version < 0 then
    raise exception 'Invalid expected version';
  end if;
  if p_payload is null
    or jsonb_typeof(p_payload) <> 'object'
    or octet_length(p_payload::text) >= 4000000 then
    raise exception 'Invalid or oversized teacher record';
  end if;

  if p_expected_version = 0 then
    insert into public.teacher_records as inserted_record (owner, payload, version)
    values (auth.uid(), p_payload, 1)
    on conflict (owner) do nothing
    returning inserted_record.version into next_version;
  else
    update public.teacher_records as current_record
    set payload = p_payload,
        version = current_record.version + 1,
        updated_at = now()
    where current_record.owner = auth.uid()
      and current_record.version = p_expected_version
    returning current_record.version into next_version;
  end if;

  if next_version is null then
    return query select false, null::bigint;
  else
    return query select true, next_version;
  end if;
end;
$$;

revoke all on function public.save_teacher_records(jsonb, bigint) from public, anon;
grant execute on function public.save_teacher_records(jsonb, bigint) to authenticated;

commit;

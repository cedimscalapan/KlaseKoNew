-- Each record stores all classes, assessments, submissions, attendance and gradebooks
-- together so the server never receives a decrypted class list.
alter table public.teacher_backups
 add column revision uuid not null default gen_random_uuid(),
 add constraint backup_format check (
 ciphertext->>'v'='2' and jsonb_typeof(ciphertext->'body')='string'
 and length(ciphertext->>'body') >= 24 and length(ciphertext->>'salt')=24
 and length(ciphertext->>'iv')=16);
revoke all on public.teacher_backups from authenticated;
grant select,delete on public.teacher_backups to authenticated;
grant insert(owner,ciphertext),update(ciphertext) on public.teacher_backups to authenticated;
create function public.klaseko_revision() returns trigger language plpgsql
set search_path='' as $$
begin
 new.updated_at=clock_timestamp();
 new.revision=gen_random_uuid();
 return new;
end
$$;
revoke execute on function public.klaseko_revision() from public,anon,authenticated;
create trigger change_revision before insert or update on public.teacher_backups
 for each row execute function public.klaseko_revision();
create index school_members_by_teacher on public.tsekna_members(teacher);
create index totals_by_teacher_month on public.tsekna_totals(teacher,month);

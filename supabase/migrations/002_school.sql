create table public.tsekna_schools(
 owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 title text not null check(char_length(trim(title)) between 1 and 90)
);
create table public.tsekna_members(
 owner uuid not null references public.tsekna_schools(owner) on delete cascade,
 teacher uuid not null references auth.users(id) on delete cascade,
 label text not null check(char_length(trim(label)) between 1 and 80),
 primary key(owner,teacher)
);
create table public.tsekna_totals(
 owner uuid not null,teacher uuid not null,month text not null check(month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
 enrollments int not null check(enrollments>=0),papers int not null check(papers>=0),
 present int not null check(present>=0),absent int not null check(absent>=0),
 primary key(owner,teacher,month),
 foreign key(owner,teacher) references public.tsekna_members(owner,teacher) on delete cascade
);
alter table public.tsekna_schools enable row level security;
alter table public.tsekna_members enable row level security;
alter table public.tsekna_totals enable row level security;
revoke all on public.tsekna_schools,public.tsekna_members,public.tsekna_totals from public,anon,authenticated;
grant select,insert,update on public.tsekna_schools to authenticated;
grant select,insert,delete on public.tsekna_members to authenticated;
grant select,insert,update,delete on public.tsekna_totals to authenticated;
create policy school_manage on public.tsekna_schools for all to authenticated using(owner=(select auth.uid())) with check(owner=(select auth.uid()));
create policy school_directory on public.tsekna_schools for select to authenticated using(exists(select 1 from public.tsekna_members m where m.owner=tsekna_schools.owner and m.teacher=(select auth.uid())));
create policy manage_members on public.tsekna_members for all to authenticated using(owner=(select auth.uid())) with check(owner=(select auth.uid()));
create policy own_membership on public.tsekna_members for select to authenticated using(teacher=(select auth.uid()));
create policy view_totals on public.tsekna_totals for select to authenticated using(owner=(select auth.uid()));
create policy submit_totals on public.tsekna_totals for all to authenticated using(teacher=(select auth.uid())) with check(teacher=(select auth.uid()) and exists(select 1 from public.tsekna_members m where m.owner=tsekna_totals.owner and m.teacher=(select auth.uid())));

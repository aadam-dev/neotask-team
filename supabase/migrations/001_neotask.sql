-- Run once in a fresh Supabase project using SQL Editor or Supabase CLI.
begin;
create table public.lists (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null check (char_length(btrim(name)) between 1 and 100 and char_length(name)<=100),
 created_at timestamptz not null default now()
);
create table public.tasks (
 id uuid primary key default gen_random_uuid(),
 list_id uuid not null references public.lists(id) on delete cascade,
 text text not null check (char_length(btrim(text)) between 1 and 500 and char_length(text)<=500),
 done boolean not null default false,
 created_at timestamptz not null default now()
);
create index lists_user_id_idx on public.lists(user_id);
create index tasks_list_id_idx on public.tasks(list_id);
alter table public.lists enable row level security;
alter table public.tasks enable row level security;
revoke all on public.lists, public.tasks from anon, authenticated;
grant select,insert,update,delete on public.lists, public.tasks to authenticated;
-- No anonymous policies; service role is reserved for trusted administrative scripts.
create policy "Owner reads lists" on public.lists for select to authenticated using ((select auth.uid())=user_id);
create policy "Owner creates lists" on public.lists for insert to authenticated with check ((select auth.uid())=user_id);
create policy "Owner modifies lists" on public.lists for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "Owner deletes lists" on public.lists for delete to authenticated using ((select auth.uid())=user_id);
-- Parent ownership must hold for both existing and proposed rows, including attempts to move tasks.
create policy "Owner reads tasks" on public.tasks for select to authenticated using (exists (select 1 from public.lists l where l.id=tasks.list_id and l.user_id=(select auth.uid())));
create policy "Owner creates tasks" on public.tasks for insert to authenticated with check (exists (select 1 from public.lists l where l.id=tasks.list_id and l.user_id=(select auth.uid())));
create policy "Owner modifies tasks" on public.tasks for update to authenticated using (exists (select 1 from public.lists l where l.id=tasks.list_id and l.user_id=(select auth.uid()))) with check (exists (select 1 from public.lists l where l.id=tasks.list_id and l.user_id=(select auth.uid())));
create policy "Owner deletes tasks" on public.tasks for delete to authenticated using (exists (select 1 from public.lists l where l.id=tasks.list_id and l.user_id=(select auth.uid())));
commit;

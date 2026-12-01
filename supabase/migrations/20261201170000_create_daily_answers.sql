create table public.daily_answers (
  id uuid primary key default gen_random_uuid(),
  question_date date not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  answer text not null check (char_length(btrim(answer)) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_answers_question_user_unique unique (question_date, user_id)
);

create index daily_answers_question_date_idx
  on public.daily_answers (question_date desc, created_at asc);

alter table public.daily_answers enable row level security;
revoke all on table public.daily_answers from public, anon, authenticated;
grant select, insert, update on table public.daily_answers to authenticated;

create policy daily_answers_read_members on public.daily_answers
  for select to authenticated
  using (public.is_couple_member());

create policy daily_answers_insert_today_self on public.daily_answers
  for insert to authenticated
  with check (
    public.is_couple_member()
    and user_id = auth.uid()
    and question_date = (timezone('Asia/Ho_Chi_Minh', now()))::date
  );

create policy daily_answers_update_self on public.daily_answers
  for update to authenticated
  using (
    public.is_couple_member()
    and user_id = auth.uid()
    and question_date <= (timezone('Asia/Ho_Chi_Minh', now()))::date
  )
  with check (
    public.is_couple_member()
    and user_id = auth.uid()
    and question_date <= (timezone('Asia/Ho_Chi_Minh', now()))::date
  );

create or replace function public.touch_daily_answer_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.touch_daily_answer_updated_at() from public, anon, authenticated;

create trigger touch_daily_answer_updated_at
  before update on public.daily_answers
  for each row execute function public.touch_daily_answer_updated_at();

do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    raise exception 'The supabase_realtime publication is required for daily answers.';
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'daily_answers'
  ) then
    execute 'alter publication supabase_realtime add table public.daily_answers';
  end if;
end;
$$;

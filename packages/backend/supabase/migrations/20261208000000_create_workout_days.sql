create table if not exists public.workout_days (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_date date not null
);

-- one check-in per user per day (critical for streak counting)
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'workout_days_user_id_workout_date_key'
      and conrelid = 'public.workout_days'::regclass
  ) then
    alter table public.workout_days
      add constraint workout_days_user_id_workout_date_key
      unique (user_id, workout_date);
  end if;
end $$;

alter table public.workout_days enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'workout_days'
      and policyname = 'Users can read own workout days'
  ) then
    create policy "Users can read own workout days"
      on public.workout_days for select
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'workout_days'
      and policyname = 'Users can insert own workout days'
  ) then
    create policy "Users can insert own workout days"
      on public.workout_days for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

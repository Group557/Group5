create table if not exists public.buddy_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,

  preferred_genders text[] not null default '{}'
    check (preferred_genders <@ array['Women', 'Men', 'Non-binary']::text[]),

  availability text[] not null default '{}'
    check (availability <@ array[
      'Early morning', 'Morning', 'Afternoon', 'Evening', 'Late night', 'Weekends'
    ]::text[]),

  goals text[] not null default '{}'
    check (goals <@ array[
      'Build muscle', 'Lose weight', 'Get stronger',
      'Improve endurance', 'Stay active', 'Train for a sport'
    ]::text[]),

  min_age int check (min_age between 16 and 99),
  max_age int check (max_age between 16 and 99),
  constraint buddy_preferences_age_range
    check (min_age is null or max_age is null or min_age <= max_age),

  preferred_major text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists buddy_preferences_set_updated_at on public.buddy_preferences;
create trigger buddy_preferences_set_updated_at
  before update on public.buddy_preferences
  for each row execute function public.set_updated_at();

alter table public.buddy_preferences enable row level security;

drop policy if exists "Users can read their own buddy preferences" on public.buddy_preferences;
create policy "Users can read their own buddy preferences"
  on public.buddy_preferences for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own buddy preferences" on public.buddy_preferences;
create policy "Users can create their own buddy preferences"
  on public.buddy_preferences for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own buddy preferences" on public.buddy_preferences;
create policy "Users can update their own buddy preferences"
  on public.buddy_preferences for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
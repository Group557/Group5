alter table public.buddy_preferences
  add column if not exists major_year text
    check (major_year is null or char_length(major_year) <= 80),
  add column if not exists workout_style text
    check (workout_style is null or char_length(workout_style) <= 300),
  add column if not exists bio text
    check (bio is null or char_length(bio) <= 500);


drop function if exists public.get_buddy_profile(uuid);

create function public.get_buddy_profile(buddy_id uuid)
returns table (
  id uuid,
  username text,
  first_name text,
  last_name text,
  age int,
  avatar_url text,
  goals text[],
  availability text[],
  major_year text,
  workout_style text,
  bio text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    p.username,
    p.first_name,
    p.last_name,
    p.age,
    p.avatar_url,
    coalesce(bp.goals, '{}'),
    coalesce(bp.availability, '{}'),
    bp.major_year,
    bp.workout_style,
    bp.bio
  from profiles p
  left join buddy_preferences bp on bp.user_id = p.id
  where p.id = buddy_id
    and p.onboarded
    and auth.uid() is not null;
$$;

revoke execute on function public.get_buddy_profile(uuid) from public, anon;
grant execute on function public.get_buddy_profile(uuid) to authenticated;
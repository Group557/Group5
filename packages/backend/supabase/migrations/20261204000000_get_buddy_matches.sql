-- Filters used to determine best matches
-- Non-negotiables (candidates are hidden if they are outside these ranges):
--   Gender: candidate's gender is in my preferred_genders (empty = any), and vice versa
--   Age: candidate's age is inside my min/max range (blank = no limit), and vice versa
-- Score (higher = better fit):
--   3 points per shared availability slot + 2 points per shared goal
--   People with no shared slots still appear, ranked last.

create or replace function public.get_buddy_matches(match_limit int default 20)
returns table (
  id uuid,
  username text,
  first_name text,
  avatar_url text,
  score int,
  shared_goals text[],
  shared_availability text[]
)
language sql
stable
security definer          
set search_path = public
as $$
  with me as (
    select
      p.id,
      case lower(p.gender) when 'male' then 'Men' when 'female' then 'Women' end as gender_label,
      p.age,
      bp.preferred_genders,
      bp.availability,
      bp.goals,
      bp.min_age,
      bp.max_age
    from profiles p
    join buddy_preferences bp on bp.user_id = p.id
    where p.id = auth.uid()
  ),
  candidates as (
    select
      p.id,
      p.username,
      p.first_name,
      p.avatar_url,
      case lower(p.gender) when 'male' then 'Men' when 'female' then 'Women' end as gender_label,
      p.age,
      bp.preferred_genders,
      bp.availability,
      bp.goals,
      bp.min_age,
      bp.max_age
    from profiles p
    join buddy_preferences bp on bp.user_id = p.id
    where p.id <> auth.uid()
      and p.onboarded
  )
  select
    c.id,
    c.username,
    c.first_name,
    c.avatar_url,
    (cardinality(o.shared_availability) * 3 + cardinality(o.shared_goals) * 2)::int as score,
    o.shared_goals,
    o.shared_availability
  from me m
  cross join candidates c
  cross join lateral (
    select
      array(select unnest(m.goals) intersect select unnest(c.goals)) as shared_goals,
      array(select unnest(m.availability) intersect select unnest(c.availability)) as shared_availability
  ) o
  where
    (cardinality(m.preferred_genders) = 0 or c.gender_label = any (m.preferred_genders))
    and (cardinality(c.preferred_genders) = 0 or m.gender_label = any (c.preferred_genders))
    and (m.min_age is null or c.age >= m.min_age)
    and (m.max_age is null or c.age <= m.max_age)
    and (c.min_age is null or m.age >= c.min_age)
    and (c.max_age is null or m.age <= c.max_age)
  order by score desc, c.first_name
  limit greatest(match_limit, 1);
$$;

revoke execute on function public.get_buddy_matches(int) from public, anon;
grant execute on function public.get_buddy_matches(int) to authenticated;
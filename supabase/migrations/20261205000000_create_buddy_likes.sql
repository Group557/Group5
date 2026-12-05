create table if not exists public.buddy_likes (
  liker_id uuid not null references public.profiles (id) on delete cascade,
  liked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (liker_id, liked_id),
  check (liker_id <> liked_id)
);

create index if not exists buddy_likes_liked_id_idx on public.buddy_likes (liked_id);

alter table public.buddy_likes enable row level security;

drop policy if exists "Users can read the likes they sent" on public.buddy_likes;
create policy "Users can read the likes they sent"
  on public.buddy_likes for select to authenticated
  using (auth.uid() = liker_id);

create or replace function public.like_buddy(target uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Not signed in';
  end if;
  if target is null or target = me then
    raise exception 'Invalid buddy';
  end if;

  insert into buddy_likes (liker_id, liked_id)
  values (me, target)
  on conflict do nothing;

  return exists (
    select 1 from buddy_likes
    where liker_id = target and liked_id = me
  );
end;
$$;

create or replace function public.get_my_matches()
returns table (
  id uuid,
  username text,
  first_name text,
  avatar_url text,
  matched_at timestamptz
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
    p.avatar_url,
    greatest(mine.created_at, theirs.created_at) as matched_at
  from buddy_likes mine
  join buddy_likes theirs
    on theirs.liker_id = mine.liked_id
   and theirs.liked_id = mine.liker_id
  join profiles p on p.id = mine.liked_id
  where mine.liker_id = auth.uid()
  order by matched_at desc;
$$;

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
      and not exists (
        select 1 from buddy_likes l
        where l.liker_id = auth.uid() and l.liked_id = p.id
      )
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

revoke execute on function public.like_buddy(uuid) from public, anon;
grant execute on function public.like_buddy(uuid) to authenticated;
revoke execute on function public.get_my_matches() from public, anon;
grant execute on function public.get_my_matches() to authenticated;
revoke execute on function public.get_buddy_matches(int) from public, anon;
grant execute on function public.get_buddy_matches(int) to authenticated;

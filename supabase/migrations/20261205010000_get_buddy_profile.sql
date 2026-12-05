create or replace function public.get_buddy_profile(buddy_id uuid)
returns table (
  id uuid,
  username text,
  first_name text,
  last_name text,
  avatar_url text,
  goals text[],
  availability text[]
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
    p.avatar_url,
    coalesce(bp.goals, '{}'),
    coalesce(bp.availability, '{}')
  from profiles p
  left join buddy_preferences bp on bp.user_id = p.id
  where p.id = buddy_id
    and p.onboarded
    and auth.uid() is not null;
$$;

revoke execute on function public.get_buddy_profile(uuid) from public, anon;
grant execute on function public.get_buddy_profile(uuid) to authenticated;
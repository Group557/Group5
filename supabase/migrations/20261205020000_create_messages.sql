create or replace function public.is_mutual_match(user_a uuid, user_b uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from buddy_likes where liker_id = user_a and liked_id = user_b
  ) and exists (
    select 1 from buddy_likes where liker_id = user_b and liked_id = user_a
  );
$$;

revoke execute on function public.is_mutual_match(uuid, uuid) from public, anon;
grant execute on function public.is_mutual_match(uuid, uuid) to authenticated;

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  check (sender_id <> recipient_id)
);

create index if not exists messages_pair_idx
  on public.messages (least(sender_id, recipient_id), greatest(sender_id, recipient_id), created_at);

alter table public.messages enable row level security;

drop policy if exists "Users can read their own messages" on public.messages;
create policy "Users can read their own messages"
  on public.messages for select to authenticated
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

drop policy if exists "Users can message their matches" on public.messages;
create policy "Users can message their matches"
  on public.messages for insert to authenticated
  with check (
    auth.uid() = sender_id
    and public.is_mutual_match(sender_id, recipient_id)
  );

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;

drop function if exists public.get_my_matches();

create function public.get_my_matches()
returns table (
  id uuid,
  username text,
  first_name text,
  avatar_url text,
  matched_at timestamptz,
  last_message text,
  last_message_at timestamptz,
  last_message_mine boolean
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
    greatest(mine.created_at, theirs.created_at) as matched_at,
    last_msg.body,
    last_msg.created_at,
    last_msg.sender_id = auth.uid()
  from buddy_likes mine
  join buddy_likes theirs
    on theirs.liker_id = mine.liked_id
   and theirs.liked_id = mine.liker_id
  join profiles p on p.id = mine.liked_id
  left join lateral (
    select m.body, m.created_at, m.sender_id
    from messages m
    where (m.sender_id = auth.uid() and m.recipient_id = p.id)
       or (m.sender_id = p.id and m.recipient_id = auth.uid())
    order by m.created_at desc
    limit 1
  ) last_msg on true
  where mine.liker_id = auth.uid()
  order by coalesce(last_msg.created_at, greatest(mine.created_at, theirs.created_at)) desc;
$$;

revoke execute on function public.get_my_matches() from public, anon;
grant execute on function public.get_my_matches() to authenticated;
import type { SupabaseClient } from "@supabase/supabase-js";

export type MutualMatch = {
  id: string;
  username: string | null;
  firstName: string | null;
  profileUrl: string | null;
  matchedAt: string;
  lastMessage: string | null;
  lastMessageAt: string | null;
  lastMessageMine: boolean;
};

type MutualMatchRow = {
  id: string;
  username: string | null;
  first_name: string | null;
  avatar_url: string | null;
  matched_at: string;
  last_message: string | null;
  last_message_at: string | null;
  last_message_mine: boolean | null;
};

export async function likeBuddy(
  client: SupabaseClient,
  targetId: string
): Promise<{ matched: boolean }> {
  const { data, error } = await client.rpc("like_buddy", { target: targetId });
  if (error) throw error;
  return { matched: data === true };
}

export async function getMyMatches(client: SupabaseClient): Promise<MutualMatch[]> {
  const { data, error } = await client.rpc("get_my_matches");
  if (error) throw error;

  return ((data ?? []) as MutualMatchRow[]).map((row) => ({
    id: row.id,
    username: row.username,
    firstName: row.first_name,
    profileUrl: row.avatar_url,
    matchedAt: row.matched_at,
    lastMessage: row.last_message,
    lastMessageAt: row.last_message_at,
    lastMessageMine: row.last_message_mine === true,
  }));
}
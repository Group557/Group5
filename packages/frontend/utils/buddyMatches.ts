import type { SupabaseClient } from "@supabase/supabase-js";

export type BuddyMatch = {
  id: string;
  username: string | null;
  firstName: string | null;
  profileUrl: string | null;
  score: number;
  sharedGoals: string[];
  sharedAvailability: string[];
};

type BuddyMatchRow = {
  id: string;
  username: string | null;
  first_name: string | null;
  avatar_url: string | null;
  score: number;
  shared_goals: string[];
  shared_availability: string[];
};

export async function getBuddyMatches(
  client: SupabaseClient,
  limit = 20
): Promise<BuddyMatch[]> {
  const { data, error } = await client.rpc("get_buddy_matches", {
    match_limit: limit,
  });
  if (error) throw error;

  return ((data ?? []) as BuddyMatchRow[]).map((row) => ({
    id: row.id,
    username: row.username,
    firstName: row.first_name,
    profileUrl: row.avatar_url,
    score: row.score,
    sharedGoals: row.shared_goals ?? [],
    sharedAvailability: row.shared_availability ?? [],
  }));
}

export function describeMatch(match: BuddyMatch): string {
  const shared = [...match.sharedAvailability, ...match.sharedGoals];
  return shared.length > 0 ? `Both: ${shared.join(" · ")}` : "New to the gym scene";
}
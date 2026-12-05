import type { SupabaseClient } from "@supabase/supabase-js";

export type BuddyPreferences = {
  genders: string[];
  availability: string[];
  goals: string[];
  minAge: string;
  maxAge: string;
  major: string;
};

export const EMPTY_BUDDY_PREFERENCES: BuddyPreferences = {
  genders: [],
  availability: [],
  goals: [],
  minAge: "",
  maxAge: "",
  major: "",
};

const MIN_ALLOWED_AGE = 16;
const MAX_ALLOWED_AGE = 99;

export function parseAge(input: string): number | null {
  const trimmed = input.trim();
  return trimmed === "" ? null : Number(trimmed);
}

export function validateBuddyPreferences(prefs: BuddyPreferences): string | null {
  const min = parseAge(prefs.minAge);
  const max = parseAge(prefs.maxAge);

  for (const age of [min, max]) {
    if (
      age !== null &&
      (!Number.isInteger(age) || age < MIN_ALLOWED_AGE || age > MAX_ALLOWED_AGE)
    ) {
      return `Ages must be whole numbers from ${MIN_ALLOWED_AGE} to ${MAX_ALLOWED_AGE}.`;
    }
  }
  if (min !== null && max !== null && min > max) {
    return "Minimum age can't be greater than maximum age.";
  }
  return null;
}


type BuddyPreferencesRow = {
  preferred_genders: string[];
  availability: string[];
  goals: string[];
  min_age: number | null;
  max_age: number | null;
  preferred_major: string | null;
};

export async function getMyBuddyPreferences(
  client: SupabaseClient,
  userId: string
): Promise<BuddyPreferences | null> {
  const { data, error } = await client
    .from("buddy_preferences")
    .select("preferred_genders, availability, goals, min_age, max_age, preferred_major")
    .eq("user_id", userId)
    .maybeSingle<BuddyPreferencesRow>();

  if (error) throw error;
  if (!data) return null;

  return {
    genders: data.preferred_genders,
    availability: data.availability,
    goals: data.goals,
    minAge: data.min_age === null ? "" : String(data.min_age),
    maxAge: data.max_age === null ? "" : String(data.max_age),
    major: data.preferred_major ?? "",
  };
}

export async function saveMyBuddyPreferences(
  client: SupabaseClient,
  userId: string,
  prefs: BuddyPreferences
): Promise<{ ok: true } | { ok: false; message: string }> {
  const validationError = validateBuddyPreferences(prefs);
  if (validationError) return { ok: false, message: validationError };

  const { error } = await client.from("buddy_preferences").upsert(
    {
      user_id: userId,
      preferred_genders: prefs.genders,
      availability: prefs.availability,
      goals: prefs.goals,
      min_age: parseAge(prefs.minAge),
      max_age: parseAge(prefs.maxAge),
      preferred_major: prefs.major.trim() === "" ? null : prefs.major.trim(),
    },
    { onConflict: "user_id" }
  );

  if (error) return { ok: false, message: error.message };
  return { ok: true };
}
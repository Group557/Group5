import type { SupabaseClient } from "@supabase/supabase-js";

export type BuddyProfile = {
  id: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  age: number | null;
  profileUrl: string | null;
  goals: string[];
  availability: string[];
  majorYear: string | null;
  workoutStyle: string | null;
  bio: string | null;
};

type BuddyProfileRow = {
  id: string;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  age: number | null;
  avatar_url: string | null;
  goals: string[];
  availability: string[];
  major_year: string | null;
  workout_style: string | null;
  bio: string | null;
};

export async function getBuddyProfile(
  client: SupabaseClient,
  buddyId: string
): Promise<BuddyProfile | null> {
  const { data, error } = await client.rpc("get_buddy_profile", {
    buddy_id: buddyId,
  });
  if (error) throw error;

  const row = (data as BuddyProfileRow[] | null)?.[0];
  if (!row) return null;

  return {
    id: row.id,
    username: row.username,
    firstName: row.first_name,
    lastName: row.last_name,
    age: row.age,
    profileUrl: row.avatar_url,
    goals: row.goals ?? [],
    availability: row.availability ?? [],
    majorYear: row.major_year,
    workoutStyle: row.workout_style,
    bio: row.bio,
  };
}

export function buddyDisplayName(profile: BuddyProfile | null): string {
  if (!profile) return "PolyFit member";
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ");
  if (fullName) return fullName;
  return profile.username ? `@${profile.username}` : "PolyFit member";
}


export type BuddyCardInput = {
  name: string;
  age: string;
  majorYear: string;
  workoutStyle: string;
  bio: string;
};

export function validateBuddyCard(input: BuddyCardInput): string | null {
  const parts = input.name.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return "Please enter your first and last name.";

  if (input.age.trim() !== "") {
    const age = Number(input.age);
    if (!Number.isInteger(age) || age < 16 || age > 99) {
      return "Age must be a whole number from 16 to 99.";
    }
  }
  return null;
}

export async function saveMyBuddyCard(
  client: SupabaseClient,
  userId: string,
  input: BuddyCardInput
): Promise<{ ok: true } | { ok: false; message: string }> {
  const validationError = validateBuddyCard(input);
  if (validationError) return { ok: false, message: validationError };

  const [firstName, ...rest] = input.name.trim().split(/\s+/);
  const blankToNull = (value: string) => (value.trim() === "" ? null : value.trim());

  const profileUpdate = await client
    .from("profiles")
    .update({
      first_name: firstName,
      last_name: rest.join(" "),
      age: input.age.trim() === "" ? null : Number(input.age),
    })
    .eq("id", userId);
  if (profileUpdate.error) return { ok: false, message: profileUpdate.error.message };

  const cardUpdate = await client.from("buddy_preferences").upsert(
    {
      user_id: userId,
      major_year: blankToNull(input.majorYear),
      workout_style: blankToNull(input.workoutStyle),
      bio: blankToNull(input.bio),
    },
    { onConflict: "user_id" }
  );
  if (cardUpdate.error) return { ok: false, message: cardUpdate.error.message };

  return { ok: true };
}
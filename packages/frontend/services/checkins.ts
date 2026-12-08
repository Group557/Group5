import { supabase } from "../../../utils/supabase";

/** Local calendar day key (YYYY-MM-DD). Avoid toISOString() (UTC). */
export function dayKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function getWorkoutDays(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from("workout_days")
    .select("workout_date")
    .eq("user_id", userId)
    .order("workout_date", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => row.workout_date as string);
}

export async function logWorkoutDay(
  userId: string,
  workoutDate: string
): Promise<void> {
  const { error } = await supabase.from("workout_days").upsert(
    { user_id: userId, workout_date: workoutDate },
    { onConflict: "user_id,workout_date", ignoreDuplicates: true }
  );

  if (error) {
    throw error;
  }
}

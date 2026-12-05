import { supabase } from "../../../utils/supabase";

export type Exercise = {
  id: number;
  exercise_name: string;
  exercise_category: string | null;
  image_paths: string[];
};

export async function getLibraryExercises() {
  return supabase
    .from("exercises")
    .select(
      "id, exercise_name, exercise_category, image_paths"
    )
    .eq("is_library", true)
    .order("exercise_name")
    .returns<Exercise[]>();
}

export function getExerciseImageUrl(
    imagePath: string
  ): string {
    return supabase.storage
      .from("exercise-images")
      .getPublicUrl(imagePath).data.publicUrl;
  }

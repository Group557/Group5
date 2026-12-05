import { supabase } from "../../../utils/supabase";
type SaveWorkoutInput = {
    requestId: string;
    name: string;
    category: string;
    description: string;
    exercises: {
      exercise_id: number;
      sets: {
        reps: number;
        weight: number;
      }[];
    }[];
  };
  
  type SavedSet = {
    id: number;
    position: number;
    reps: number;
    weight: number;
  };
  
  type SavedWorkoutExercise = {
    id: number;
    position: number;
    exercise: {
      exercise_name: string;
    } | null;
    sets: SavedSet[];
  };
  
  export type SavedWorkout = {
    id: number;
    workout_name: string;
    performed_at: string;
    weight_unit: string;
    exercises: SavedWorkoutExercise[];
  };
  export async function saveCompletedWorkout(
    input: SaveWorkoutInput
  ) {
    return supabase.rpc("save_completed_workout", {
      p_request_id: input.requestId,
      p_name: input.name.trim(),
      p_exercises: input.exercises,
      p_category: input.category || null,
      p_notes: input.description.trim() || null,
    });
  }
  export async function deleteSavedWorkout(
    workoutId: number,
    userId: string
  ): Promise<void> {
    const { data, error } = await supabase
      .from("workouts")
      .delete()
      .eq("id", workoutId)
      .eq("user_id", userId)
      .select("id");
  
    if (error) {
      throw new Error(error.message);
    }
  
    if (!data?.length) {
      throw new Error(
        "This workout could not be deleted. Refresh and try again."
      );
    }
  }
  export async function getSavedWorkouts(userId: string) {
    return supabase
      .from("workouts")
      .select(`
        id,
        workout_name,
        performed_at,
        weight_unit,
        exercises:workout_exercises (
          id,
          position,
          exercise:exercises (
            exercise_name
          ),
          sets:workout_sets (
            id,
            position,
            reps,
            weight
          )
        )
      `)
      .eq("user_id", userId)
      .order("performed_at", { ascending: false })
      .order("id", { ascending: false })
      .returns<SavedWorkout[]>();
  }
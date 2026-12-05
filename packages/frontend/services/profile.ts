import { supabase } from "../../../utils/supabase";


//retrieve onboarding status
export async function getOnboardingStatus(
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("profiles")
    .select("onboarded")
    .eq("id", userId)
    .single();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("Profile not found.");
  }

  return data.onboarded === true;
}

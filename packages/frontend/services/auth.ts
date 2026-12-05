import { supabase } from "../../../utils/supabase";

export async function signIn(email: string, password: string) {
  return supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
}

export async function register(email: string, password: string) {
  return supabase.auth.signUp({
    email: email.trim(),
    password,
  });
}
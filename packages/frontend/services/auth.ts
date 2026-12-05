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
export async function verifyEmailCode(
  email: string,
  code: string
) {
  return supabase.auth.verifyOtp({
    email: email.trim(),
    token: code.trim(),
    type: "email",
  });
}
export async function resendSignupCode(email: string) {
  return supabase.auth.resend({
    type: "signup",
    email: email.trim(),
  });
}
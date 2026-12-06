import { recoverySupabase, supabase } from "../../../utils/supabase";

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
export async function requestPasswordReset(email: string) {
  return recoverySupabase.auth.resetPasswordForEmail(
    email.trim()
  );
}

export async function verifyPasswordResetCode(
  email: string,
  code: string
) {
  return recoverySupabase.auth.verifyOtp({
    email: email.trim(),
    token: code.trim(),
    type: "recovery",
  });
}

export async function updatePassword(newPassword: string) {
  return recoverySupabase.auth.updateUser({
    password: newPassword,
  });
}

export async function signOutAfterPasswordReset() {
  return recoverySupabase.auth.signOut({ scope: "local" });
}
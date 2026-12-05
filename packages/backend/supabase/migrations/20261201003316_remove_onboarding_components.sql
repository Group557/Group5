-- Removed forms are no longer required to complete onboarding.
alter table public.profiles
  drop constraint profiles_onboarding_complete_check;
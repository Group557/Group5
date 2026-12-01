import type { GOAL_OPTIONS } from "./options";

export type PrimaryGoal =
  (typeof GOAL_OPTIONS)[number]["value"];

export type OnboardingStep =
  | "name"
  | "age"
  | "height"
  | "gender";

export type Gender = "male" | "female";
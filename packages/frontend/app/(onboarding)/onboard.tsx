import AgeForm from "@/components/onboarding/AgeForm";
import GenderForm from "@/components/onboarding/GenderForm";
import HeightForm from "@/components/onboarding/HeightForm";
import NameForm from "@/components/onboarding/NameForm";

import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  View,
  type ScrollViewInstance
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../../../utils/supabase";
import { styles } from "../../components/onboarding/styles";
import { useAuth } from "../../context/AuthProvider";

import type {
  Gender,
  OnboardingStep
} from "@/components/onboarding/types";

export default function Onboarding() {
  // 1. Get session and refreshProfile from useAuth.
  const { session, refreshProfile } = useAuth();

  // 2. Create state:
  // saving: boolean, initially false
  // message: string, initially empty
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [currentStep, setCurrentStep] =
    useState<OnboardingStep>("name");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [ageInput, setAgeInput] = useState("");
  const [heightInput, setHeightInput] = useState("");

  const [gender, setGender] = useState<Gender | null>(null);

  const scrollRef = useRef<ScrollViewInstance>(null);
  const submittingRef = useRef(false);
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [currentStep]);

  const steps: OnboardingStep[] = [
    "name",
    "age",
    "height",
    "gender"
  ];

  const currentStepIndex = steps.indexOf(currentStep);
  const totalSteps = steps.length;
  const isLastStep = currentStepIndex === totalSteps - 1;

  function goToStep(step: OnboardingStep) {
    Keyboard.dismiss();
    setMessage("");
    setCurrentStep(step);
  }

  function handleBack() {
    if (submittingRef.current) return;

    const previousStep = steps[currentStepIndex - 1];

    if (previousStep) {
      goToStep(previousStep);
    }
  }

  function validateStep(step: OnboardingStep): string | null {
    switch (step) {
      case "name":
        return firstName.trim() && lastName.trim()
          ? null
          : "Please enter both your first and last name.";

      case "age": {
        const input = ageInput.trim();
        if (input === "") return null;

        const age = Number(input);
        return /^\d+$/.test(input) &&
          Number.isInteger(age) &&
          age >= 1 &&
          age <= 120
          ? null
          : "Enter a whole-number age from 1 to 120, or leave it blank.";
      }

      case "height": {
        const input = heightInput.trim();
        if (input === "") return null;

        const height = Number(input);
        return /^\d+(\.\d+)?$/.test(input) &&
          Number.isFinite(height) &&
          height > 0
          ? null
          : "Enter a positive height in centimeters, or leave it blank.";
      }

      case "gender":
        return gender === null ||
          gender === "male" ||
          gender === "female"
          ? null
          : "Select Male or Female, or leave it unselected.";
    }
  }

  function handleNext() {
    if (submittingRef.current) return;

    const error = validateStep(currentStep);

    if (error) {
      setMessage(error);
      return;
    }

    if (isLastStep) {
      void handleSubmit();
      return;
    }

    const nextStep = steps[currentStepIndex + 1];

    if (nextStep) {
      goToStep(nextStep);
    }
  }

  async function handleSubmit() {
    if (submittingRef.current) return;

    if (!session) {
      setMessage("Please sign in to finish onboarding.");
      return;
    }

    // Recheck every applicable form before saving.
    for (const step of steps) {
      const error = validateStep(step);

      if (error) {
        goToStep(step);
        setMessage(error);
        return;
      }
    }

    submittingRef.current = true;
    setSaving(true);
    setMessage("");
    Keyboard.dismiss();

    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .update({
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          age:
            ageInput.trim() === ""
              ? null
              : Number(ageInput.trim()),
          height_cm:
            heightInput.trim() === ""
              ? null
              : Number(heightInput.trim()),
          gender,
          onboarded: true
        })
        .eq("id", session.user.id)
        .select("onboarded")
        .single();

      if (error) {
        setMessage(error.message);
        return;
      }

      if (!profile?.onboarded) {
        setMessage(
          "Your onboarding information could not be saved."
        );
        return;
      }

      await refreshProfile();
    } catch {
      setMessage("Unable to save. Please try again.");
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      {message ? (
        <Text style={styles.error} accessibilityRole="alert">
          {message}
        </Text>
      ) : null}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets>
        <Text style={styles.progress}>
          Step {currentStepIndex + 1} of {totalSteps}
        </Text>

        {currentStep === "name" && (
          <NameForm
            firstName={firstName}
            lastName={lastName}
            onFirstNameChange={setFirstName}
            onLastNameChange={setLastName}
          />
        )}

        {currentStep === "age" && (
          <AgeForm value={ageInput} onChange={setAgeInput} />
        )}
        {currentStep === "height" && (
          <HeightForm
            value={heightInput}
            onChange={setHeightInput}
          />
        )}
        {currentStep === "gender" && (
          <GenderForm gender={gender} onChange={setGender} />
        )}
        <View style={styles.navigation}>
          {currentStepIndex > 0 && (
            <Pressable
              onPress={handleBack}
              disabled={saving}
              accessibilityRole="button"
              accessibilityLabel="Back to previous step"
              accessibilityState={{ disabled: saving }}
              style={[
                styles.backButton,
                saving && styles.disabled
              ]}>
              <Text style={styles.backButtonText}>Back</Text>
            </Pressable>
          )}

          <Pressable
            onPress={handleNext}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel={
              saving
                ? "Saving onboarding"
                : isLastStep
                  ? "Finish onboarding"
                  : "Next step"
            }
            accessibilityState={{
              disabled: saving,
              busy: saving
            }}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.optionPressed,
              saving && styles.disabled
            ]}>
            <Text style={styles.primaryButtonText}>
              {saving
                ? "Saving..."
                : isLastStep
                  ? "Finish onboarding"
                  : "Next"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";

import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { palette } from "../../constants/theme";
import {
  requestPasswordReset,
  signOutAfterPasswordReset,
  updatePassword,
  verifyPasswordResetCode
} from "../../services/auth";

export default function ForgotPasswordScreen() {
  const [step, setStep] = useState<
    "email" | "code" | "password" | "success"
  >("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSendCode() {
    if (submitting) return;
    setMessage("");

    if (!email.trim()) {
      setMessage("Please enter your email.");
      return;
    }

    setSubmitting(true);

    try {
      const { error } = await requestPasswordReset(email);

      if (error) {
        setMessage(error.message);
        return;
      }

      setStep("code");
      setMessage(
        "If an account exists for this email, a reset code has been sent."
      );
    } catch {
      setMessage(
        "Unable to send a reset code. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyCode() {
    if (submitting) return;

    setMessage("");

    if (!code.trim()) {
      setMessage("Please enter the code from your email.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await verifyPasswordResetCode(
        email,
        code
      );

      if (error || !data.session) {
        setMessage(
          error?.message ??
            "Verification failed. Please try again."
        );
        return;
      }

      setCode("");
      setStep("password");
    } catch {
      setMessage(
        "Unable to verify your code. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }
  async function handleUpdatePassword() {
    if (submitting) return;

    setMessage("");

    if (!password || !confirmPassword) {
      setMessage("Please enter and confirm your new password.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const { error } = await updatePassword(password);

      if (error) {
        setMessage(error.message);
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setStep("success");
      setMessage("Your password has been updated.");
    } catch {
      setMessage(
        "Unable to update your password. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }
  async function handleReturnToLogin() {
    if (submitting) return;

    setSubmitting(true);

    try {
      const { error } = await signOutAfterPasswordReset();

      if (error) {
        setMessage(error.message);
        return;
      }

      router.dismissTo("/login");
    } catch {
      setMessage("Unable to sign out. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to login"
            onPress={handleReturnToLogin}
            disabled={submitting}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
              submitting && styles.disabled
            ]}>
            <Ionicons
              name="arrow-back"
              size={22}
              color={palette.forest}
            />
            <Text style={styles.backButtonText}>
              Back to login
            </Text>
          </Pressable>
          <Text style={styles.title}>
            {step === "success"
              ? "Password updated"
              : "Reset password"}
          </Text>

          {step === "email" && (
            <>
              <Text style={styles.label}>Email</Text>
              <TextInput
                placeholderTextColor={palette.placeholder}
                accessibilityLabel="Email"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!submitting}
                style={styles.input}
              />

              <Pressable
                accessibilityRole="button"
                onPress={handleSendCode}
                disabled={submitting}
                style={({ pressed }) => [
                  styles.button,
                  pressed && styles.pressed,
                  submitting && styles.disabled
                ]}>
                <Text style={styles.buttonText}>
                  {submitting
                    ? "Sending..."
                    : "Send reset code"}
                </Text>
              </Pressable>
            </>
          )}

          {step === "code" && (
            <>
              <Text style={styles.description}>
                Enter the code sent to your email.
              </Text>

              <Text style={styles.label}>Reset code</Text>
              <TextInput
                placeholderTextColor={palette.placeholder}
                accessibilityLabel="Reset code"
                placeholder="Verification code"
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!submitting}
                style={styles.input}
              />

              <Pressable
                accessibilityRole="button"
                onPress={handleVerifyCode}
                disabled={submitting}
                style={({ pressed }) => [
                  styles.button,
                  pressed && styles.pressed,
                  submitting && styles.disabled
                ]}>
                <Text style={styles.buttonText}>
                  {submitting ? "Verifying..." : "Verify code"}
                </Text>
              </Pressable>
            </>
          )}

          {step === "password" && (
            <>
              <Text style={styles.description}>
                Choose your new password.
              </Text>

              <Text style={styles.label}>New password</Text>
              <TextInput
                placeholderTextColor={palette.placeholder}
                accessibilityLabel="New password"
                placeholder="New password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                editable={!submitting}
                style={styles.input}
              />

              <Text style={styles.label}>
                Confirm new password
              </Text>
              <TextInput
                placeholderTextColor={palette.placeholder}
                accessibilityLabel="Confirm new password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                editable={!submitting}
                style={styles.input}
              />

              <Pressable
                accessibilityRole="button"
                onPress={handleUpdatePassword}
                disabled={submitting}
                style={({ pressed }) => [
                  styles.button,
                  pressed && styles.pressed,
                  submitting && styles.disabled
                ]}>
                <Text style={styles.buttonText}>
                  {submitting
                    ? "Updating..."
                    : "Update password"}
                </Text>
              </Pressable>
            </>
          )}

          {step === "success" && (
            <Pressable
              accessibilityRole="button"
              onPress={handleReturnToLogin}
              disabled={submitting}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.pressed,
                submitting && styles.disabled
              ]}>
              <Text style={styles.buttonText}>
                {submitting
                  ? "Signing out..."
                  : "Return to login"}
              </Text>
            </Pressable>
          )}

          {message ? (
            <Text
              style={styles.message}
              accessibilityLiveRegion="polite">
              {message}
            </Text>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.forest
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 56
  },
  card: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: palette.surface,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 36
  },
  title: {
    fontSize: 36,
    fontWeight: "700",
    color: "#182022",
    textAlign: "center",
    marginBottom: 36
  },
  description: {
    color: palette.inkMuted,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: palette.inkMuted,
    marginBottom: 8
  },
  input: {
    width: "100%",
    minHeight: 56,
    backgroundColor: palette.chrome,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 24,
    fontSize: 16,
    color: palette.ink
  },
  message: {
    color: palette.inkMuted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 20
  },
  button: {
    boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.18)",
    width: "100%",
    minHeight: 56,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.goldLight,
    marginTop: 8
  },
  buttonText: {
    color: palette.forest,
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center"
  },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    minHeight: 30,
    marginBottom: 10,
    marginTop: -10
  },
  backButtonText: {
    color: palette.forest,
    fontSize: 14,
    fontWeight: "600"
  }
});

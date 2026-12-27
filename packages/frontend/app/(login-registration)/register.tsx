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
  register,
  resendSignupCode,
  verifyEmailCode
} from "../../services/auth";
export default function RegisterScreen() {
  const [code, setCode] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] =
    useState(false);

  async function handleRegister() {
    if (submitting || confirmationSent) return;

    setMessage("");

    if (!email.trim() || !password || !confirmPassword) {
      setMessage("Please fill in all three fields.");
      return;
    }
    if (!email.toLowerCase().endsWith("@calpoly.edu")) {
      setMessage("Please enter a Cal Poly email");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const { data, error } = await register(email, password);

      if (error) {
        setMessage(error.message);
        return;
      }

      setPassword("");
      setConfirmPassword("");

      if (!data.session) {
        setConfirmationSent(true);
        setMessage(
          "Enter the verification code sent to your email."
        );
      }
      // If Supabase returns a session, AuthProvider and the
      // root layout handle navigation to the signed-in flow.
    } catch {
      setMessage(
        "Unable to create your account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }
  async function handleVerifyCode() {
    if (submitting) return;

    if (!code.trim()) {
      setMessage("Please enter the code from your email.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const { data, error } = await verifyEmailCode(
        email,
        code
      );

      if (error) {
        setMessage(error.message);
        return;
      }

      if (!data.session) {
        setMessage(
          "Verification did not complete. Please try again."
        );
        return;
      }

      // AuthProvider receives the session and the root layout
      // takes the user into the signed-in flow.
    } catch {
      setMessage(
        "Unable to verify your code. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendCode() {
    if (submitting) return;

    setSubmitting(true);
    setMessage("");

    try {
      const { error } = await resendSignupCode(email);

      if (error) {
        setMessage(error.message);
        return;
      }

      setCode("");
      setMessage("A new code was requested. Check your email.");
    } catch {
      setMessage(
        "Unable to resend the code. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const disabled = submitting || confirmationSent;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.title}>
            {confirmationSent
              ? "Verify your email"
              : "Create a new account"}
          </Text>
          {!confirmationSent && (
            <>
              <Text style={styles.label}>Email</Text>
              <TextInput
                placeholderTextColor={palette.placeholder}

                style={styles.input}
                accessibilityLabel="Email"
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!disabled}
              />

              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordField}>
                <TextInput
                  style={styles.passwordInput}
                  editable={!disabled}
                  accessibilityLabel="Password"
                  placeholder="Create a password"
                  placeholderTextColor={palette.placeholder}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <Pressable
                  accessibilityRole="button"
                  disabled={disabled}
                  accessibilityLabel={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onPress={() =>
                    setShowPassword((current) => !current)
                  }
                  style={styles.eyeButton}>
                  <Ionicons
                    name={
                      showPassword
                        ? "eye-off-outline"
                        : "eye-outline"
                    }
                    size={22}
                    color={palette.inkMuted}
                  />
                </Pressable>
              </View>

              <Text style={styles.label}>Confirm password</Text>
              <View style={styles.passwordField}>
                <TextInput
                  style={styles.passwordInput}
                  accessibilityLabel="Confirm password"
                  placeholder="Confirm password"
                  placeholderTextColor={palette.placeholder}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!disabled}
                />

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  disabled={disabled}
                  onPress={() =>
                    setShowConfirmPassword(
                      (current) => !current
                    )
                  }
                  style={styles.eyeButton}>
                  <Ionicons
                    name={
                      showConfirmPassword
                        ? "eye-off-outline"
                        : "eye-outline"
                    }
                    size={22}
                    color={palette.inkMuted}
                  />
                </Pressable>
              </View>
            </>
          )}

          {confirmationSent && (
            <>
              <Text style={styles.message}>
                Enter the code sent to {email.trim()}.
              </Text>

              <Text style={styles.label}>
                Verification code
              </Text>
              <TextInput
                style={styles.input}
                accessibilityLabel="Verification code"
                placeholder="Enter your code"
                placeholderTextColor={palette.placeholder}
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!submitting}
              />
            </>
          )}

          {message ? (
            <Text
              accessibilityLiveRegion="polite"
              style={styles.isError}>
              {message}
            </Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            disabled={submitting}
            style={[
              styles.button,
              submitting && styles.disabled
            ]}
            onPress={
              confirmationSent
                ? handleVerifyCode
                : handleRegister
            }>
            <Text style={styles.buttonText}>
              {submitting
                ? "Please wait..."
                : confirmationSent
                  ? "Verify email"
                  : "Create account"}
            </Text>
          </Pressable>

          {confirmationSent && (
            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              onPress={handleResendCode}
              style={styles.link}>
              <Text style={styles.linkText}>Resend code</Text>
            </Pressable>
          )}

          <Pressable
            accessibilityRole="button"
            disabled={submitting}

            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/login");
              }
            }}
            style={styles.link}>
            <Text style={styles.linkText}>
              Already have an account? Log in
            </Text>
          </Pressable>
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
    fontSize: 30,
    fontWeight: "700",
    color: "#182022",
    textAlign: "center",
    marginBottom: 32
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
    color: palette.ink,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20
  },
  button: {
    boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.18)",

    width: "100%",
    minHeight: 56,
    backgroundColor: palette.goldLight,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center"
  },
  buttonText: {
    color: palette.forest,
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center"
  },
  disabled: {
    opacity: 0.6
  },
  link: {
    paddingVertical: 20,
    alignItems: "center"
  },
  linkText: {
    color: palette.forest,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center"
  },
  passwordField: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    minHeight: 56,
    backgroundColor: palette.chrome,
    borderRadius: 14,
    marginBottom: 24
  },
  passwordInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 56,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 14,
    fontSize: 16,
    color: palette.ink
  },
  eyeButton: {
    width: 48,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center"
  },
  isError: {
    color: palette.danger,
    marginBottom: 20
  }
});

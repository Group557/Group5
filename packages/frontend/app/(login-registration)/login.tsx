import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { getOnboardingStatus } from "../../services/profile";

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

import { signIn } from "../../services/auth";

export default function HomeScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  //route user to either onboarding or dashboard depending on their onboarded status
  /*Send the token from FE to BE on authenticated calls (22-26)*/
  //refactored code to use the getOnboardingStatus function from profile.ts
  async function routeUser(userID: string) {
    try {
      const onboarded = await getOnboardingStatus(userID);
      if (onboarded) {
        router.replace("/home");
      } else {
        router.replace("/(onboarding)/onboard");
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "An unknown error occurred.";
      setMessage(message);
    }
  }

  /*Sign-in endpoint with hashed password(Supabase hashes them for us automatically), then token generation*/
  async function handleSignIn() {
    setMessage("");

    if (!email.trim() || !password) {
      setMessage("Please enter your email and password.");
      return;
    }
    if (!email.toLowerCase().endsWith("@calpoly.edu")) {
      setMessage("Please enter a Cal Poly email");
      return;
    }

    const { data, error } = await signIn(email, password);

    if (error) {
      setMessage(error.message);
      console.log("You got a supabase Error");
      return;
    }

    await routeUser(data.user.id);
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.title}>Login</Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            accessibilityLabel="Email"
            placeholder="you@calpoly.edu"
            placeholderTextColor={palette.placeholder}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordField}>
            <TextInput
              style={styles.passwordInput}
              accessibilityLabel="Password"
              placeholder="Enter your password"
              placeholderTextColor={palette.placeholder}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                showPassword ? "Hide password" : "Show password"
              }
              onPress={() =>
                setShowPassword((current) => !current)
              }
              style={styles.eyeButton}>
              <Ionicons
                name={
                  showPassword
                    ? "eye-outline"
                    : "eye-off-outline"
                }
                size={22}
                color={palette.inkMuted}
              />
            </Pressable>
          </View>

          {message ? (
            <Text
              style={styles.message}
              accessibilityLiveRegion="polite">
              {message}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/forgot-password")}>
            <Text>Forgot password?</Text>
          </Pressable>

          <Pressable
            onPress={handleSignIn}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              styles.loginButton,
              pressed && styles.pressed
            ]}>
            <Text style={styles.loginButtonText}>Log In</Text>
          </Pressable>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Or</Text>
            <View style={styles.dividerLine} />
          </View>

          <Pressable
            onPress={() => router.push("/register")}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              styles.registerButton,
              pressed && styles.pressed
            ]}>
            <Text style={styles.registerButtonText}>
              Create a new account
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
    fontSize: 36,
    fontWeight: "700",
    color: "#182022",
    textAlign: "center",
    marginBottom: 36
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
    color: palette.danger,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20
  },
  button: {
    boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.18)",

    width: "100%",
    minHeight: 56,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center"
  },
  loginButton: {
    backgroundColor: palette.goldLight,
    marginTop: 8
  },
  loginButtonText: {
    color: palette.forest,
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center"
  },
  registerButton: {
    backgroundColor: palette.forest
  },
  registerButtonText: {
    color: palette.onDark,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center"
  },
  pressed: {
    opacity: 0.8
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginVertical: 28
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: palette.lineSoft
  },
  dividerText: {
    color: palette.inkMuted,
    fontSize: 14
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
  }
});
